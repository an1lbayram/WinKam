from __future__ import annotations

import argparse
import sys

from . import __version__
from .admin import require_admin
from .backup import backup
from .cleaner import do_clean
from .config import load_config
from .log import make_logger, make_run_id
from .paths import config_path, logs_dir
from .system import network_reset, repair


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="winkam", description="WinKam (Python CLI)")
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")

    sub = p.add_subparsers(dest="cmd", required=True)

    clean = sub.add_parser("clean", help="Temizlik")
    clean.add_argument("--mode", choices=["safe", "advanced", "dry-run"], default="safe")

    sub.add_parser("repair", help="SFC + DISM onarim")
    sub.add_parser("network", help="Ag sifirlama")

    b = sub.add_parser("backup", help="Sistem imaj yedegi (wbadmin)")
    b.add_argument("--target", help="Hedef surucu harfi (orn: D)", default=None)

    return p


def main(argv: list[str] | None = None) -> int:
    if sys.platform == "win32":
        import ctypes
        ctypes.windll.kernel32.SetConsoleOutputCP(65001)

    logger = None
    try:
        args = build_parser().parse_args(argv)
        if not (args.cmd == "clean" and args.mode == "dry-run"):
            require_admin()

        cfg = load_config(config_path())
        run_id = make_run_id()
        logger = make_logger(logs_dir(cfg.settings.logs_dir), run_id)
        logger.log(f"WinKam {__version__} started.")

        if args.cmd == "clean":
            mode = args.mode
            if mode == "dry-run":
                do_clean("DRY_RUN", cfg, logger)
            elif mode == "advanced":
                do_clean("ADVANCED", cfg, logger)
            else:
                do_clean("SAFE", cfg, logger)
        elif args.cmd == "repair":
            repair(logger)
        elif args.cmd == "network":
            network_reset(logger)
        elif args.cmd == "backup":
            backup(args.target, logger)

        logger.log("WinKam completed.")
        return 0
    except KeyboardInterrupt:
        print("\n[IPTAL] Islem kullanici tarafindan durduruldu.", file=sys.stderr, flush=True)
        if logger:
            logger.log("CANCELLED: interrupted by user.")
        return 130
    except SystemExit as exc:
        code = exc.code if isinstance(exc.code, int) else (0 if exc.code is None else 1)
        if logger and code:
            logger.log(f"ERROR: command exited with code {code}.")
        raise
    except Exception as exc:
        print(f"[HATA] {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
        if logger:
            logger.log(f"ERROR: {type(exc).__name__}: {exc}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
