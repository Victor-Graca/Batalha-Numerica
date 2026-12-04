from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

EXTENSOES_IMAGEM = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}

# Proporção exata 5:4 da janela de arte do MonsterCardFrame (~300 DPI em 55x44mm).
# Com tamanho_pixel=4, gera grade uniforme de 160x128 (estilo 16-bit detalhado).
TAMANHO_CARTA_PADRAO = (640, 512)


def normalizar_para_carta(img, tamanho_saida=TAMANHO_CARTA_PADRAO, foco=(0.5, 0.4)):
    """
    Corrige orientação EXIF e recorta/redimensiona a ilustração com fundo
    para a proporção exata da janela da carta (5:4) sem distorcer.
    """
    img = ImageOps.exif_transpose(img)
    return ImageOps.fit(
        img,
        tamanho_saida,
        method=Image.Resampling.LANCZOS,
        centering=foco
    )


def criar_pixel_art(
    caminho_entrada,
    caminho_saida,
    tamanho_saida=TAMANHO_CARTA_PADRAO,
    tamanho_pixel=5,
    num_cores=28,
    limiar_preto=45,
    contorno_preto=False
):
    with Image.open(caminho_entrada) as img:
        img = normalizar_para_carta(img, tamanho_saida=tamanho_saida)
        img = img.convert("RGBA")
        largura_alvo, altura_alvo = img.size

        alfa_orig = img.getchannel("A")
        img_rgb = ImageEnhance.Color(img.convert("RGB")).enhance(1.2)
        img = img_rgb.convert("RGBA")
        img.putalpha(alfa_orig)

        nova_largura = max(1, largura_alvo // tamanho_pixel)
        nova_altura = max(1, altura_alvo // tamanho_pixel)

        img_pequena = img.resize(
            (nova_largura, nova_altura),
            resample=Image.Resampling.BOX
        )

        dados = []
        pixels = getattr(img_pequena, "get_flattened_data", img_pequena.getdata)()
        for r, g, b, a in pixels:
            if a < 128:
                dados.append((0, 0, 0, 0))
            elif max(r, g, b) < limiar_preto:
                dados.append((0, 0, 0, 255))
            else:
                dados.append((r, g, b, 255))
        img_pequena.putdata(dados)

        if num_cores:
            img_pequena = img_pequena.quantize(
                colors=num_cores,
                method=Image.Quantize.FASTOCTREE,
                dither=Image.Dither.NONE
            ).convert("RGBA")

        if contorno_preto:
            px = img_pequena.load()
            w, h = img_pequena.size
            borda = []
            for y in range(h):
                for x in range(w):
                    if px[x, y][3] == 0:
                        for nx, ny in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
                            if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 255:
                                borda.append((x, y))
                                break
            for x, y in borda:
                px[x, y] = (0, 0, 0, 255)

        img_pixelada = img_pequena.resize(
            (largura_alvo, altura_alvo),
            resample=Image.Resampling.NEAREST
        )

        caminho_saida = Path(caminho_saida)
        caminho_saida.parent.mkdir(parents=True, exist_ok=True)
        img_pixelada.save(caminho_saida)
        print(
            f"Imagem salva em: {caminho_saida} "
            f"({largura_alvo}x{altura_alvo} | grade {nova_largura}x{nova_altura})"
        )


def processar_pasta(
    pasta_entrada,
    pasta_saida,
    tamanho_saida=TAMANHO_CARTA_PADRAO,
    tamanho_pixel=4,
    num_cores=28,
    limiar_preto=45,
    contorno_preto=False
):
    pasta_entrada = Path(pasta_entrada)
    pasta_saida = Path(pasta_saida)

    pasta_entrada.mkdir(parents=True, exist_ok=True)
    pasta_saida.mkdir(parents=True, exist_ok=True)

    imagens = sorted(
        arquivo for arquivo in pasta_entrada.rglob("*")
        if arquivo.is_file() and arquivo.suffix.lower() in EXTENSOES_IMAGEM
    )

    if not imagens:
        print(f"Nenhuma imagem encontrada em: {pasta_entrada}")
        return

    for arquivo in imagens:
        caminho_relativo = arquivo.relative_to(pasta_entrada)
        caminho_saida = (pasta_saida / caminho_relativo).with_suffix(".png")
        criar_pixel_art(
            caminho_entrada=arquivo,
            caminho_saida=caminho_saida,
            tamanho_saida=tamanho_saida,
            tamanho_pixel=tamanho_pixel,
            num_cores=num_cores,
            limiar_preto=limiar_preto,
            contorno_preto=contorno_preto
        )


if __name__ == "__main__":
    DIRETORIO_BASE = Path(__file__).resolve().parent
    PASTA_ENTRADA = DIRETORIO_BASE / "personagens"
    PASTA_SAIDA = DIRETORIO_BASE / "personagens_pixel_art"

    processar_pasta(
        pasta_entrada=PASTA_ENTRADA,
        pasta_saida=PASTA_SAIDA,
        tamanho_saida=TAMANHO_CARTA_PADRAO,
        tamanho_pixel=4,
        num_cores=28,
        limiar_preto=45,
        contorno_preto=False
    )