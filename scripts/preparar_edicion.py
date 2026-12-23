"""Deja lista la carpeta .ediciones/ (rama claude/ediciones) para escribir una edición.

Uso, desde la carpeta del proyecto:  py scripts/preparar_edicion.py
No toca los archivos de trabajo de main: todo pasa en .ediciones/.
"""
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TALLER = RAIZ / ".ediciones"
RAMA = "claude/ediciones"


def git(*args, donde=RAIZ, exigir=True):
    r = subprocess.run(["git", *args], cwd=donde, capture_output=True, text=True, encoding="utf-8")
    if exigir and r.returncode:
        sys.exit(f"Falló git {' '.join(args)}:\n{r.stderr or r.stdout}")
    return r.returncode == 0


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    git("fetch", "origin")
    remota = git("rev-parse", "--verify", "-q", f"origin/{RAMA}", exigir=False)
    if not TALLER.exists():
        git("worktree", "prune")
        git("worktree", "add", "-B", RAMA, str(TALLER), f"origin/{RAMA}" if remota else "origin/main")
    elif remota:
        git("merge", "--no-edit", f"origin/{RAMA}", donde=TALLER)
    git("merge", "--no-edit", "origin/main", donde=TALLER)
    (TALLER / "data" / "archivo").mkdir(exist_ok=True)
    subprocess.run([sys.executable, str(TALLER / "scripts" / "titulares.py")], cwd=TALLER, check=False)

    ahora = datetime.now(timezone(timedelta(hours=-6)))
    hora = next((h for h in (21, 14, 7) if ahora.hour >= h), None)
    dia = ahora if hora else ahora - timedelta(days=1)
    print(f"\nEdición que toca: {dia:%Y-%m-%d}T{hora or 21:02d}:00:00-06:00")
    print("Escribe en:", TALLER / "data" / "edicion.json")
    print("Pistas en: ", TALLER / "data" / "vivo.json")


if __name__ == "__main__":
    main()
