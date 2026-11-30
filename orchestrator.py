"""Orquestador Gemini (director creativo + auditor visual) <-> Claude Code CLI (ejecutor 3D / render).

Flujo:
  1. Pides una idea por consola.
  2. Gemini escribe el guion y el plan plano por plano -> current_plan.md
  3. Claude Code (claude -p) lee el plan y produce el video con el motor blocky-studio -> OUTPUT_VIDEO
  4. Gemini ve el .mp4 y responde APROBADO o hasta 5 correcciones; Claude corrige y re-renderiza (máx. MAX_ITERATIONS).

Requisitos:
  - GEMINI_API_KEY en el entorno o en un archivo .env en la raíz (ya está en .gitignore: no se sube).
  - Claude Code CLI ("claude") en el PATH, o su ruta en la variable CLAUDE_BIN.
  - Dos agentes: director (CLAUDE_MODEL_DIRECTOR, por defecto "opus") y render (CLAUDE_MODEL_RENDER, por defecto "haiku").
  - pip install google-genai python-dotenv  (ya instalados en el Python del sistema)

Uso:  python orchestrator.py
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STUDIO = ROOT / "blocky-studio"
PROYECTO = os.environ.get("ORQ_PROYECTO", "orquestado")          # carpeta en blocky-studio/projects/
OUTPUT_VIDEO = STUDIO / "out" / f"{PROYECTO}.mp4"                  # donde el pipeline exporta el .mp4 final
PLAN = ROOT / "current_plan.md"
MAX_ITERATIONS = 4
MODELO = os.environ.get("GEMINI_MODEL", "gemini-2.5-pro")
CLAUDE_TOOLS = "Bash,Edit,Write,Read,Glob,Grep"
# Dos agentes de Claude Code con modelo propio:
#   director (criterio: armar el video, storyboard, correcciones)  -> Opus por defecto
#   render   (mecánico: mezclar audio, renderizar, verificar)       -> Haiku por defecto
DIRECTOR_MODEL = os.environ.get("CLAUDE_MODEL_DIRECTOR", "opus")
RENDER_MODEL = os.environ.get("CLAUDE_MODEL_RENDER", "haiku")


# ------------------------------------------------------------------ configuración
def cargar_env():
    """Lee .env de la raíz (con python-dotenv si está, si no a mano). No pisa variables ya definidas."""
    env = ROOT / ".env"
    if not env.exists():
        return
    try:
        from dotenv import load_dotenv
        load_dotenv(env, override=False)
        return
    except ImportError:
        pass
    for linea in env.read_text(encoding="utf-8").splitlines():
        linea = linea.strip()
        if linea and not linea.startswith("#") and "=" in linea:
            k, v = linea.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def cliente():
    from google import genai
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        sys.exit("Falta GEMINI_API_KEY: ponla en el entorno o en un archivo .env en la raíz (GEMINI_API_KEY=...).")
    return genai.Client(api_key=key)


def claude_bin():
    exe = os.environ.get("CLAUDE_BIN") or shutil.which("claude")
    if exe and exe.lower().endswith((".cmd", ".bat", ".ps1")):
        # en Windows npm instala un claude.cmd; cmd.exe corta los prompts de varias líneas, así que se usa el .exe real
        nativo = Path(exe).parent / "node_modules" / "@anthropic-ai" / "claude-code" / "bin" / "claude.exe"
        if nativo.exists():
            exe = str(nativo)
    if not exe:
        sys.exit("No encuentro el comando 'claude'. Instala Claude Code CLI (npm install -g @anthropic-ai/claude-code) "
                 "o define CLAUDE_BIN con la ruta del ejecutable.")
    return exe


# ------------------------------------------------------------------ 1. director
DIRECTOR = """Eres el director creativo de "Curiosidades con Sticky", un canal de YouTube Shorts en español para niños.
Formato: historias "Reglas del pueblo" en un mundo de muñecos de bloques de juguete (genérico, NO Roblox ni Minecraft),
inspirado en el ritmo de los canales virales de ese género (como @Gelo2MC / SoyGelo), pero con historia, personajes y
título 100 % ORIGINALES: nunca copies sus historias, nombres, frases exactas ni diseños, ni uses logos o marcas.
Protagonista y narrador en primera persona: Sticky (calvo, esmoquin negro, corbatín, gafas de lectura y bufanda azul).
Apto para niños: misterio y tensión sí, violencia o sustos fuertes no; moraleja positiva.

IDEA DEL DUEÑO: {idea}

Entrega en Markdown, en este orden:

## Título
MAYÚSCULAS + "!!!": "EN ESTE PUEBLO, SI [regla], [consecuencia]!!!"

## Guion (380-450 palabras)
- Empieza con "En este pueblo...". Frases telegráficas de 8-12 palabras, vocabulario latino cotidiano.
- Onomatopeyas (plop, crack, toc toc...). Incluye "Nos mudamos un lunes y nadie nos avisó".
- El alcalde culpa al protagonista. Giro emocional con "Entonces entendí...". CTA final de suscripción con broma ligera.
- Un párrafo por línea. Si habla un personaje, márcalo así: [ALCALDE]: texto.

## Plan técnico plano por plano (un plano cada ~2 s)
Tabla con columnas: # | tiempo | frase | escenario | iluminación (día / atardecer / noche / interior) | acción y pose |
cámara (contrapicado, crash zoom, whip, plano medio, primer plano, sobre el hombro...) | expresión facial | música (acto) | SFX
Escenarios disponibles en el motor: pueblo suburbano de casas de colores (día, atardecer y noche azul con estrellas),
cocina, cuarto (cocina con cama),
campo de noche, calle del recuerdo (flashback cálido). Actos de música: misterio, comico, tension, silencio, triste, calido.

## Reparto
Cada personaje con colores de ropa y pelo (fringe, bun, long, ponytail, curly, spikyTop, sidePart, bald, beanie,
rainHat, topHat). El alcalde: galera (topHat), traje azul marino, banda y bigote, nada militar.
"""


def gemini_director_script(idea: str) -> str:
    client = cliente()
    print(f"[gemini] escribiendo guion y plan con {MODELO}...")
    r = client.models.generate_content(model=MODELO, contents=DIRECTOR.format(idea=idea))
    plan = r.text or ""
    PLAN.write_text(plan, encoding="utf-8")
    print(f"[gemini] plan guardado en {PLAN.name} ({len(plan.split())} palabras)")
    return plan


# ------------------------------------------------------------------ 2. ejecutor
def run_claude(prompt: str, model: str = DIRECTOR_MODEL) -> int:
    cmd = [claude_bin(), "-p", prompt, "--model", model, "--allowedTools", CLAUDE_TOOLS]
    print(f"[claude:{model}] trabajando... (puede tardar)")
    proc = subprocess.run(cmd, cwd=ROOT, text=True, encoding="utf-8", errors="replace")
    print(f"[claude] terminó con código {proc.returncode}")
    return proc.returncode


PROMPT_CREAR = f"""Lee CLAUDE.md y current_plan.md. Produce el video del plan con el motor blocky-studio, siguiendo la
skill blocky-3d-story-video y copiando los helpers de blocky-studio/projects/vigilante/make_story.py:
1. Crea blocky-studio/projects/{PROYECTO}/ con script.txt (el guion), cast.json (Sticky elegante + reparto del plan;
   usa el torso tuxedo, extras y scale que ya tiene el motor) y make_story.py.
2. Voz con edge-tts por línea (narrador es-MX-JorgeNeural +12%, cada personaje con su voz), alinea con
   ALIGN_LANG=es scripts/align.py y revisa con voice_check.py.
3. Si existen modelos .glb en ./assets/, úsalos; si no hay, usa los avatares del motor (no inventes archivos).
4. Música por actos (assets/musica) y SFX del estudio; mezcla con scripts/mix_audio.py.
5. Genera el storyboard, míralo y corrige hasta que te guste (build-video.ts deja projects/{PROYECTO}/final.json).
NO renderices el video final: de eso se encarga otro agente. Termina cuando final.json y el audio mezclado
(public/audio/{PROYECTO}.wav) estén listos. No copies historias ni personajes de otros canales.
Al final, agrega una entrada en docs/BITACORA.md."""

PROMPT_RENDER = f"""Eres el agente de render. No cambies código, guiones ni personajes. En la carpeta blocky-studio:
1. Si falta public/audio/{PROYECTO}.wav, mézclalo con .venv/Scripts/python scripts/mix_audio.py (narración, words.json,
   sounds.json, sfx y música de projects/{PROYECTO}/).
2. Renderiza: npx remotion render src/index.ts Final out/{PROYECTO}.mp4 --props=projects/{PROYECTO}/final.json --gl=angle --crf=16 --concurrency=2 --timeout=180000
3. Verifica que out/{PROYECTO}.mp4 existe y dura lo esperado (ffprobe). Si el render falla, informa el error tal cual."""


def prompt_corregir(feedback: str, it: int) -> str:
    return f"""Ronda de corrección {it}. El auditor revisó blocky-studio/out/{PROYECTO}.mp4 y pidió esto:

{feedback}

Aplica las correcciones en blocky-studio/projects/{PROYECTO}/ (make_story.py, cast.json, audio) o en el motor si hace
falta, vuelve a generar storyboard, final.json y la mezcla. NO renderices: lo hace el agente de render.
Si una corrección pide algo que el motor no puede hacer, haz lo más cercano y anótalo en docs/BITACORA.md."""


# ------------------------------------------------------------------ 3. auditor
AUDITOR = """Eres el auditor visual de un Short vertical de historias "Reglas del pueblo" con muñecos de bloques de
juguete (no Roblox). Compara este video (ronda {it}) con el estándar de los canales top del género (como @Gelo2MC):
a) Entorno y casas: casas suburbanas coloridas y detalladas vs. cajas rústicas u horizonte vacío.
b) Cabello y personajes: si el proyecto tiene modelos .glb en ./assets/, que se usen con volumen orgánico y no cubos
   pegados; el alcalde debe ser seguro para niños (sombrero de copa y banda, sin estética militar).
c) Cámaras y animación: cortes cada 1.5-2.5 s, contrapicados, crash zooms, expresiones vivas.
d) Audio: música dinámica por actos, voz rápida sin silencios largos, SFX realistas.
Si cumple todo, responde ÚNICAMENTE la palabra APROBADO.
Si no, responde una lista numerada de máximo 5 correcciones técnicas concretas (qué toma, qué cambiar, con números)."""


def gemini_review_video(video_path: Path, iteration: int) -> str:
    client = cliente()
    print(f"[gemini] subiendo {video_path.name} para revisión...")
    video_file = client.files.upload(file=str(video_path))
    try:
        while video_file.state.name != "ACTIVE":
            if video_file.state.name == "FAILED":
                raise RuntimeError("Gemini no pudo procesar el video")
            time.sleep(5)
            video_file = client.files.get(name=video_file.name)
        r = client.models.generate_content(model=MODELO, contents=[video_file, AUDITOR.format(it=iteration)])
        return (r.text or "").strip()
    finally:
        try:
            client.files.delete(name=video_file.name)
        except Exception as e:  # no frenar el flujo por la limpieza
            print(f"[gemini] aviso: no pude borrar el archivo temporal ({e})")


# ------------------------------------------------------------------ 4. SEO y próximas ideas
SEO = """Eres el estratega de YouTube del canal "Curiosidades con Sticky" (Shorts en español para niños, historias
"Reglas del pueblo" con muñecos de bloques de juguete: animación propia, NO es un juego ni contenido de Roblox o Minecraft).
Este es el plan del Short que se acaba de aprobar:

{plan}

Entrega en texto plano, con estos cuatro apartados y sus encabezados:

1. TÍTULOS
Los 5 mejores títulos con el formato viral del género (como los de @Gelo2MC: MAYÚSCULAS, regla absurda, "!!!"),
pero originales y fieles a esta historia. Cada uno de menos de 50 caracteres (cuéntalos). Marca el ganador con ★ y
explica en una línea por qué gana.

2. DESCRIPCIÓN
Una descripción corta (2-3 líneas, con gancho en la primera) y 6 hashtags: #shorts #animacion #historias #animacion3d
y 2 del tema de esta historia. No uses #roblox ni #minecraft: el video no es de esos juegos y YouTube lo trata como
metadatos engañosos.

3. TAGS
Tags separados por comas, menos de 450 caracteres en total, listos para pegar en YouTube Studio. Nada de marcas ajenas.

4. PRÓXIMOS SHORTS
3 propuestas para el siguiente Short. Cada una con: título, gancho de los primeros 3 segundos (la frase exacta),
tipo de giro (A = la entidad era incomprendida y el culpable era otro; B = la regla tenía un motivo bueno y oculto),
y el elemento visual clave que lo hará reconocible. Historias originales y aptas para niños.
"""


def gemini_generate_seo_and_next_ideas(plan_path: Path, output_dir: Path) -> Path | None:
    """Lee el plan aprobado y guarda youtube_metadata.txt junto al video (títulos, descripción, tags, próximas ideas)."""
    if not plan_path.exists():
        print(f"[gemini] no encuentro {plan_path}; no genero metadatos.")
        return None
    client = cliente()
    print(f"[gemini] generando títulos, descripción, tags y próximas ideas con {MODELO}...")
    r = client.models.generate_content(model=MODELO, contents=SEO.format(plan=plan_path.read_text(encoding="utf-8")))
    texto = (r.text or "").strip()
    out = Path(output_dir) / "youtube_metadata.txt"
    out.write_text(texto + "\n", encoding="utf-8")
    # aviso si los tags pasan el límite de YouTube Studio (450 caracteres)
    bloque = texto.split("TAGS", 1)[-1].split("4.", 1)[0] if "TAGS" in texto else ""
    linea = max((l.strip() for l in bloque.splitlines()), key=len, default="")
    if len(linea) > 450:
        print(f"[gemini] ojo: la lista de tags tiene {len(linea)} caracteres (límite 450); recórtala antes de pegarla.")
    print(f"[gemini] metadatos guardados en {out}")
    return out


# ------------------------------------------------------------------ flujo
def main():
    cargar_env()
    cliente(), claude_bin()            # falla temprano si falta la clave o el CLI
    idea = input("Idea del Short: ").strip()
    if not idea:
        sys.exit("Sin idea no hay video.")
    gemini_director_script(idea)
    run_claude(PROMPT_CREAR, DIRECTOR_MODEL)
    run_claude(PROMPT_RENDER, RENDER_MODEL)
    for it in range(1, MAX_ITERATIONS + 1):
        if not OUTPUT_VIDEO.exists():
            print(f"[orquestador] no existe {OUTPUT_VIDEO}; le pido a Claude que lo renderice.")
            run_claude(PROMPT_RENDER, RENDER_MODEL)
            continue
        veredicto = gemini_review_video(OUTPUT_VIDEO, it)
        print(f"\n[gemini] ronda {it}:\n{veredicto}\n")
        if veredicto.strip().strip(".").upper() == "APROBADO":
            print(f"[orquestador] APROBADO en la ronda {it}: {OUTPUT_VIDEO}")
            gemini_generate_seo_and_next_ideas(PLAN, OUTPUT_VIDEO.parent)
            return
        if it == MAX_ITERATIONS:
            break
        run_claude(prompt_corregir(veredicto, it), DIRECTOR_MODEL)
        run_claude(PROMPT_RENDER, RENDER_MODEL)
    print(f"[orquestador] se acabaron las {MAX_ITERATIONS} rondas sin APROBADO. Último video: {OUTPUT_VIDEO}")


if __name__ == "__main__":
    main()
