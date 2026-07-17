import subprocess
import tempfile
import os
from pathlib import Path

def run_calc(input_content):
    with tempfile.TemporaryDirectory() as tmpdir:
        d = Path(tmpdir)
        input_file = d / "input.txt"
        output_file = d / "output.txt"
        input_file.write_text(input_content)
        orig_cwd = os.getcwd()
        try:
            os.chdir(tmpdir)
            subprocess.run(["python", "main.py"], check=True, timeout=10)
        finally:
            os.chdir(orig_cwd)
        if output_file.exists():
            return output_file.read_text()
        return ""

def test_addition():
    result = run_calc("10 + 5")
    assert result.strip() == "15"

def test_subtraction():
    result = run_calc("100 - 25")
    assert result.strip() == "75"

def test_multiplication():
    result = run_calc("3 * 4")
    assert result.strip() == "12"

def test_division():
    result = run_calc("20 / 5")
    assert result.strip() == "4.00"

def test_multiple_lines():
    result = run_calc("10 + 5\n3 * 4\n20 / 5")
    lines = result.strip().splitlines()
    assert lines == ["15", "12", "4.00"]
