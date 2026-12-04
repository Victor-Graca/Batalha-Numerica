import math
import random
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

EXTENSOES_IMAGEM = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}

# Proporção exata 5:4 da janela de arte do MonsterCardFrame (~300 DPI em 55x44mm).
# Com tamanho_pixel=2, gera grade uniforme de 320x256 (estilo 16-bit detalhado).
TAMANHO_CARTA_PADRAO = (640, 512)
TAMANHO_PIXEL_PADRAO = 2
NUM_CORES_PADRAO = 56
LIMIAR_PRETO_PADRAO = 15
SATURACAO_PADRAO = 1.08


def _criar_extensao_lateral(fg, lado, largura_ext, altura):
    """
    Gera uma extensão lateral orgânica para imagens verticais combinando:
    - horizonte contínuo a partir da borda extrema (sem puxar partes do personagem)
    - textura espelhada sutil perto da junção
    - variação suave de nuvens/névoa (determinística) para que a quantização
      pixel art forme manchas naturais em vez de faixas lisas.
    """
    fg_w = fg.width
    largura_total = largura_ext + 28  # margem extra para fusão suave sob a arte

    # 1) Base atmosférica contínua (apenas os 3.5% mais externos = puro cenário)
    faixa_pura = max(10, int(fg_w * 0.035))
    if lado == "esq":
        borda_pura = fg.crop((0, 0, faixa_pura, altura))
    else:
        borda_pura = fg.crop((fg_w - faixa_pura, 0, fg_w, altura))

    base = borda_pura.resize((largura_total, altura), resample=Image.Resampling.BICUBIC)
    base = base.filter(ImageFilter.GaussianBlur(radius=14)).convert("RGB")

    # 2) Camada de detalhe espelhado (faixa de ~10% para dar relevo perto da junção)
    faixa_det = max(24, int(fg_w * 0.10))
    if lado == "esq":
        tira_det = fg.crop((0, 0, faixa_det, altura)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    else:
        tira_det = fg.crop((fg_w - faixa_det, 0, fg_w, altura)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)

    detalhe = tira_det.resize((largura_total, altura), resample=Image.Resampling.BICUBIC)
    detalhe = detalhe.filter(ImageFilter.GaussianBlur(radius=5)).convert("RGB")

    # 3) Ruído orgânico de baixa frequência (nuvens/névoa) com semente fixa
    rng = random.Random(42 if lado == "esq" else 99)
    ruido_w = max(8, largura_total // 14)
    ruido_h = max(8, altura // 14)
    ruido_img = Image.new("L", (ruido_w, ruido_h))
    ruido_img.putdata([rng.randint(112, 144) for _ in range(ruido_w * ruido_h)])
    ruido_img = ruido_img.resize((largura_total, altura), resample=Image.Resampling.BICUBIC)
    ruido_img = ruido_img.filter(ImageFilter.GaussianBlur(radius=6))

    px_base = base.load()
    px_det = detalhe.load()
    px_ruido = ruido_img.load()
    saida = Image.new("RGBA", (largura_total, altura))
    px_out = saida.load()

    for x in range(largura_total):
        # t = 0 na borda externa da carta, t = 1 na junção com a arte principal
        t = (x / max(1, largura_total - 1)) if lado == "esq" else (1.0 - x / max(1, largura_total - 1))
        # Detalhe espelhado mais presente próximo à junção e dissolvendo para o fundo
        peso_det = 0.65 * (t ** 1.4)
        # Vinheta sutil apenas na extremidade externa (0.91 -> 1.0)
        escurecer = 0.91 + 0.09 * (t ** 0.7)

        for y in range(altura):
            rb, gb, bb = px_base[x, y]
            rd, gd, bd = px_det[x, y]
            delta = (px_ruido[x, y] - 128) * 0.65 * (1.0 - 0.5 * t)

            r = int(max(0, min(255, (rb * (1.0 - peso_det) + rd * peso_det) * escurecer + delta)))
            g = int(max(0, min(255, (gb * (1.0 - peso_det) + gd * peso_det) * escurecer + delta)))
            b = int(max(0, min(255, (bb * (1.0 - peso_det) + bd * peso_det) * escurecer + delta)))
            px_out[x, y] = (r, g, b, 255)

    return saida


def _enquadrar_retrato_sem_corte(img, tamanho_saida=TAMANHO_CARTA_PADRAO, foco_y=0.35):
    """
    Para ilustrações verticais (ex.: 3:4) encaixadas numa janela 5:4:
    preserva o personagem inteiro sem cortar cabeça/asas/armas, estendendo
    organicamente o cenário lateral com fusão suave em cosseno antes da pixelização.
    """
    alvo_w, alvo_h = tamanho_saida
    orig_w, orig_h = img.size

    # Mantém ~88% da altura com foco ligeiramente acima do centro para preservar
    # cabeça/asas/lança no topo e pés/cascos na base, reduzindo a sobra lateral.
    altura_visivel = min(orig_h, int(round(orig_h * 0.88)))
    sobra_y = max(0, orig_h - altura_visivel)
    topo_y = int(round(sobra_y * foco_y))
    img_cortada = img.crop((0, topo_y, orig_w, topo_y + altura_visivel))

    # Redimensiona mantendo proporção para ocupar 100% da altura alvo
    escala = alvo_h / img_cortada.height
    fg_w = min(alvo_w, int(round(img_cortada.width * escala)))
    fg = img_cortada.resize((fg_w, alvo_h), resample=Image.Resampling.LANCZOS).convert("RGBA")

    offset_x = (alvo_w - fg_w) // 2
    sobra_esq = offset_x
    sobra_dir = alvo_w - fg_w - offset_x

    canvas = Image.new("RGBA", (alvo_w, alvo_h))

    if sobra_esq > 0:
        ext_esq = _criar_extensao_lateral(fg, "esq", sobra_esq, alvo_h)
        canvas.paste(ext_esq, (0, 0))

    if sobra_dir > 0:
        ext_dir = _criar_extensao_lateral(fg, "dir", sobra_dir, alvo_h)
        canvas.paste(ext_dir, (offset_x + fg_w - 28, 0))

    # Fusão suave em curva cosseno nas bordas laterais para eliminar qualquer emenda vertical
    borda_suave = max(18, int(fg_w * 0.06))
    mascara = Image.new("L", (fg_w, alvo_h), 255)
    px_m = mascara.load()
    for x in range(borda_suave):
        t = x / borda_suave
        alfa = int(255 * 0.5 * (1.0 - math.cos(math.pi * t)))
        for y in range(alvo_h):
            px_m[x, y] = alfa
            px_m[fg_w - 1 - x, y] = alfa

    canvas.paste(fg, (offset_x, 0), mascara)
    return canvas


def normalizar_para_carta(img, tamanho_saida=TAMANHO_CARTA_PADRAO, foco=(0.5, 0.35)):
    """
    Corrige orientação EXIF e enquadra a ilustração na proporção 5:4 da carta
    sem distorcer. Imagens verticais são enquadradas com extensão suave do cenário
    para evitar cortes no personagem.
    """
    img = ImageOps.exif_transpose(img)
    alvo_w, alvo_h = tamanho_saida
    proporcao_img = img.width / img.height
    proporcao_alvo = alvo_w / alvo_h

    if proporcao_img < proporcao_alvo * 0.85:
        return _enquadrar_retrato_sem_corte(img, tamanho_saida=tamanho_saida, foco_y=foco[1])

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
    tamanho_pixel=TAMANHO_PIXEL_PADRAO,
    num_cores=NUM_CORES_PADRAO,
    limiar_preto=LIMIAR_PRETO_PADRAO,
    saturacao=SATURACAO_PADRAO,
    contorno_preto=False
):
    with Image.open(caminho_entrada) as img:
        img = normalizar_para_carta(img, tamanho_saida=tamanho_saida)
        img = img.convert("RGBA")
        largura_alvo, altura_alvo = img.size

        alfa_orig = img.getchannel("A")
        img_rgb = ImageEnhance.Color(img.convert("RGB")).enhance(saturacao)
        img = img_rgb.convert("RGBA")
        img.putalpha(alfa_orig)

        nova_largura = max(1, largura_alvo // tamanho_pixel)
        nova_altura = max(1, altura_alvo // tamanho_pixel)

        img_pequena = img.resize(
            (nova_largura, nova_altura),
            resample=Image.Resampling.LANCZOS
        )

        dados = []
        pixels = getattr(img_pequena, "get_flattened_data", img_pequena.getdata)()
        for r, g, b, a in pixels:
            if a < 128:
                dados.append((0, 0, 0, 0))
            elif limiar_preto > 0 and max(r, g, b) < limiar_preto:
                dados.append((0, 0, 0, 255))
            else:
                dados.append((r, g, b, 255))
        img_pequena.putdata(dados)

        if num_cores:
            alfa_pequeno = img_pequena.getchannel("A")
            img_quant = img_pequena.convert("RGB").quantize(
                colors=num_cores,
                method=Image.Quantize.MEDIANCUT,
                dither=Image.Dither.NONE
            ).convert("RGBA")
            img_quant.putalpha(alfa_pequeno)
            img_pequena = img_quant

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
    tamanho_pixel=TAMANHO_PIXEL_PADRAO,
    num_cores=NUM_CORES_PADRAO,
    limiar_preto=LIMIAR_PRETO_PADRAO,
    saturacao=SATURACAO_PADRAO,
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
            saturacao=saturacao,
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
        tamanho_pixel=TAMANHO_PIXEL_PADRAO,
        num_cores=NUM_CORES_PADRAO,
        limiar_preto=LIMIAR_PRETO_PADRAO,
        saturacao=SATURACAO_PADRAO,
        contorno_preto=False
    )