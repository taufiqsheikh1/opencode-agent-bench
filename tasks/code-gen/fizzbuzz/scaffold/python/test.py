from main import fizzbuzz

def test_fizzbuzz_basic():
    assert fizzbuzz(1) == [1]

def test_fizzbuzz_three():
    assert fizzbuzz(3) == [1, 2, "Fizz"]

def test_fizzbuzz_five():
    result = fizzbuzz(5)
    assert result[4] == "Buzz"

def test_fizzbuzz_fifteen():
    result = fizzbuzz(15)
    assert result[14] == "FizzBuzz"

def test_fizzbuzz_length():
    assert len(fizzbuzz(10)) == 10
