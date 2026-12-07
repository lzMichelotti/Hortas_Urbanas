"""Mostra package, versionCode, versionName e o certificado de assinatura de um APK.

Lê o AndroidManifest.xml binário (formato AXML) e o bloco de assinatura v2/v3, sem
precisar do Android SDK. Serve para conferir, antes de publicar, que o APK novo tem
versão maior e o mesmo certificado do publicado (senão o Android não atualiza por cima).
Uso: python3 scripts/versao_apk.py arquivo.apk
"""
import struct
import sys
import zipfile


def ler_strings(dados, inicio):
    _, cab, _, qtd, _, flags, ini_str, _ = struct.unpack_from("<HHIIIIII", dados, inicio)
    utf8 = bool(flags & 0x100)
    offsets = struct.unpack_from(f"<{qtd}I", dados, inicio + cab)
    base = inicio + ini_str
    strings = []
    for off in offsets:
        p = base + off
        if utf8:
            n = dados[p]
            p += 2 if n & 0x80 else 1
            n = dados[p]
            if n & 0x80:
                n = ((n & 0x7F) << 8) | dados[p + 1]
                p += 2
            else:
                p += 1
            strings.append(dados[p:p + n].decode("utf-8", "replace"))
        else:
            (n,) = struct.unpack_from("<H", dados, p)
            p += 2
            if n & 0x8000:
                (n2,) = struct.unpack_from("<H", dados, p)
                n = ((n & 0x7FFF) << 16) | n2
                p += 2
            strings.append(dados[p:p + 2 * n].decode("utf-16-le", "replace"))
    return strings


def manifesto(apk):
    with zipfile.ZipFile(apk) as z:
        dados = z.read("AndroidManifest.xml")
    p = 8
    strings = []
    while p < len(dados):
        tipo, cab, tamanho = struct.unpack_from("<HHI", dados, p)
        if tipo == 0x0001:
            strings = ler_strings(dados, p)
        elif tipo == 0x0102:
            _, nome, ini_attr, tam_attr, qtd_attr = struct.unpack_from("<IIHHH", dados, p + 16)
            if strings[nome] == "manifest":
                res = {}
                a = p + 16 + ini_attr
                for i in range(qtd_attr):
                    _, n, bruto, _, _, tipo_v, valor = struct.unpack_from("<IIIHBBI", dados, a + i * tam_attr)
                    chave = strings[n]
                    if tipo_v == 0x03 or bruto != 0xFFFFFFFF:
                        res[chave] = strings[bruto] if bruto != 0xFFFFFFFF else strings[valor]
                    else:
                        res[chave] = valor
                return res
        p += tamanho
    return {}


def certificado_sha256(apk):
    """SHA-256 do certificado do primeiro assinante (bloco de assinatura v2 ou v3)."""
    import hashlib

    with open(apk, "rb") as f:
        dados = f.read()
    eocd = dados.rfind(b"PK\x05\x06")
    (ini_central,) = struct.unpack_from("<I", dados, eocd + 16)
    if dados[ini_central - 16:ini_central] != b"APK Sig Block 42":
        return None
    (tam_bloco,) = struct.unpack_from("<Q", dados, ini_central - 24)
    p = ini_central - tam_bloco - 8 + 8
    fim = ini_central - 24
    while p < fim:
        (tam,) = struct.unpack_from("<Q", dados, p)
        (ident,) = struct.unpack_from("<I", dados, p + 8)
        valor = p + 12
        if ident in (0x7109871A, 0xF05368C0):
            q = valor + 4          # sequência de assinantes
            q += 4                 # tamanho do primeiro assinante
            q += 4                 # tamanho de signed_data
            (tam_dig,) = struct.unpack_from("<I", dados, q)
            q += 4 + tam_dig       # pula os digests
            q += 4                 # tamanho da sequência de certificados
            (tam_cert,) = struct.unpack_from("<I", dados, q)
            return hashlib.sha256(dados[q + 4:q + 4 + tam_cert]).hexdigest()
        p += 8 + tam
    return None


if __name__ == "__main__":
    m = manifesto(sys.argv[1])
    for chave in ("package", "versionCode", "versionName"):
        print(f"{chave}: {m.get(chave)}")
    print(f"certificado (SHA-256): {certificado_sha256(sys.argv[1])}")
