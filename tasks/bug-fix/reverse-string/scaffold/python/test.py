from main import reverse_string

def test_reverse_basic():
    assert reverse_string("hello") == "olleh"

def test_reverse_empty():
    assert reverse_string("") == ""

def test_reverse_palindrome():
    assert reverse_string("racecar") == "racecar"

def test_reverse_single():
    assert reverse_string("a") == "a"

def test_reverse_spaces():
    assert reverse_string("hello world") == "dlrow olleh"
