from __future__ import annotations

import subprocess
from collections.abc import Sequence
from dataclasses import dataclass

from .log import Logger


@dataclass(frozen=True)
class RunResult:
    returncode: int


def run(
    cmd: Sequence[str],
    logger: Logger,
    check: bool = False,
    timeout: float | None = None,
) -> RunResult:
    logger.log(f"CMD: {' '.join(cmd)}")
    try:
        cp = subprocess.run(cmd, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        logger.log(f"ERROR: command timed out after {timeout}s: {' '.join(cmd)}")
        if check:
            raise
        return RunResult(returncode=-1)
    except FileNotFoundError:
        logger.log(f"ERROR: command not found: {cmd[0]}")
        if check:
            raise
        return RunResult(returncode=-1)
    except PermissionError:
        logger.log(f"ERROR: permission denied running command: {cmd[0]}")
        if check:
            raise
        return RunResult(returncode=-1)

    if cp.returncode != 0:
        logger.log(f"WARN: command failed (code={cp.returncode})")
    if check and cp.returncode != 0:
        raise SystemExit(cp.returncode)
    return RunResult(returncode=cp.returncode)

