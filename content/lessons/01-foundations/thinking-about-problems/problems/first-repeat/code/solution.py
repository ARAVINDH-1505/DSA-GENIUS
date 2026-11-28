def first_repeat(nums):
    """Walk from left to right. Return [v] for the first value v that we meet
    for the second time. Return [] if no value repeats.
    """
    seen = set()  # values we have met so far
    for x in nums:
        if x in seen:
            return [x]
        seen.add(x)
    return []
