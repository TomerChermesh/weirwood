"""Checks for spoilers.py: python3 -m pytest data-pipeline/test_spoilers.py (or run it directly)."""
from spoilers import by_year, death_revealed_in, event_revealed_in, story_until


def test_events_use_the_book_that_tells_them():
    # Whispering Wood: told in AGOT, looked back on later.
    assert event_revealed_in({'year': 299, 'sources': ['ACOK 39', 'ACOK Appendix', 'ADWD 46', 'AFFC 38', 'AGOT 63']}) == 1
    # Oxcross: one background citation in AGOT, told in ACOK.
    assert event_revealed_in({'year': 299, 'sources': ['ACOK 32', 'ACOK 35', 'ACOK 39', 'ADWD 46', 'AGOT 63']}) == 2
    assert event_revealed_in({'year': 299, 'sources': ['ASOS']}) == 3
    assert event_revealed_in({'year': 299, 'sources': ['TWOIAF']}) == 3  # no main-series source: cautious by year
    assert event_revealed_in({'year': -8000, 'sources': ['ASOS 30']}) == 0  # history


def test_deaths_and_story():
    assert death_revealed_in({'slug': 'robb-stark', 'death_year': 299}) == 3
    assert death_revealed_in({'slug': 'someone', 'death_year': 300}) == 5
    assert death_revealed_in({'slug': 'someone', 'death_year': None}) is None
    assert story_until({'slug': 'x', 'death_year': None, 'book_appearances': ['AGOT']}) == 5
    assert story_until({'slug': 'x', 'death_year': 100, 'book_appearances': ['AGOT']}) == 0
    assert by_year(298) == 1 and by_year(297) == 0


if __name__ == '__main__':
    test_events_use_the_book_that_tells_them()
    test_deaths_and_story()
    print('ok')
