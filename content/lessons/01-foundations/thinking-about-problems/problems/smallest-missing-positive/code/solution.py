def smallest_missing_positive(nums):
    """Return the smallest whole number 1, 2, 3, ... that is NOT in nums.

    Key fact: with n values, the answer is at most n + 1.
    (Even if the list holds exactly 1..n, the answer is n + 1.)
    So we only need to remember which of 1..n are present.
    """
    n = len(nums)
    present = [False] * (n + 2)  # present[v] is True if v is in nums (for 1 <= v <= n)
    for x in nums:
        if 1 <= x <= n:  # values outside 1..n can never be the answer, so skip them
            present[x] = True
    answer = 1
    while present[answer]:
        answer += 1
    return answer
