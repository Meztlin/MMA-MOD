// The words in the cutscenes. When they play is in js/cues.js, how they look is in js/cutscenes.js.
(() => {
  // What it says under the gravestone, by how it happened. Every way in OL.murder needs a line here.
  OL.epitaphs = {
    'Something in the tea': 'Two sugars. Never again.',
    'A wet floor and no sign': 'There was a sign. It was in your cupboard.',
    'Loosen one bolt': 'It was a very good piano, too.',
    'Send a very special parcel': 'Signed for. Briefly.',
    'Rewrite their satnav': 'You have arrived.',
    'Swap the parachute': 'Eleven tea towels, all dry.',
    'Leave a window open for the bees': 'The bees have no comment.',
    'A walk by the cliffs': 'It was a lovely photo.',
    'Wait in the dark': 'The kettle had not even boiled.',
    'A little boat trip': 'A table for one, please.',
    'Challenge them to a duel': 'Ten paces is a lot of counting.',
    'Push something heavy off a roof': 'X marks the spot.',
    'Let the lions out': 'The lions slept until Thursday.',
    'Hire a professional': 'The receipt says "plumbing".',
    'Use your power': 'The doctor writes a question mark.',
  };
  OL.awkward = ['This is awkward.', 'You both look at the bucket.', '"I can explain," you say. You cannot.', 'You start to whistle. It does not help.'];

  // Front pages. Headline first, then the small print.
  OL.papers = {
    'scheme-vending': ['Every crisp gone', 'City wakes up hungry'], 'scheme-mascot': ['Kevin taken!', 'Kestrel "seemed keen"'], 'scheme-clock': ['Who has the time?', 'Town clock missing since noon, or later'],
    'scheme-blackout': ['Lights out', 'Printed by candle'], 'scheme-blackmail': ['Council pays up', 'Nobody will say what for'], 'scheme-train': ['Gold train robbed', 'Driver "did think it felt light"'],
    'scheme-banks': ['All 31 banks!', 'Robber leaves reviews'], 'scheme-bridge': ['Bridge stolen', 'Drivers asked to jump'], 'scheme-channel': ['You are all watching me', 'By special request'],
    'scheme-skyscraper': ['Tower has a lie down', 'City looks up, then sideways'], 'scheme-market': ['Market crashes', 'One buyer very cheerful'], 'scheme-navy': ['Navy missing', 'Have you looked behind the island?'],
    'scheme-sun': ['No sun today', 'Or until we pay'], 'scheme-erase': ['Where is it?', 'City not where we left it'], 'scheme-sell': ['Country sold', 'Buyer has questions'],
    'mission-cat': ['All cats down', 'Desmond also down'], 'mission-lost': ['Found asleep on a bear', 'Bear was stuffed'], 'mission-gang': ['Gang forms choir', 'Tenors still wanted'],
    'mission-fire': ['Everybody out', 'Goldfish "fine"'], 'mission-heist': ['Heist stopped with sandwiches', 'Bank says thank you'], 'mission-train': ['Train stopped by chest', 'Passengers spill tea'],
    'mission-flood': ['Wave held back', 'One minute longer than needed'], 'mission-hostages': ['All 200 free', 'Not one shot fired'], 'mission-lair': ['Lair raided', 'Shark in good spirits'],
    'mission-volcano': ['Volcano plugged', 'Island names soup'], 'mission-war': ['War called off', 'Somebody laughed'], 'mission-comet': ['Comet misses', '"I leaned on it," says hero'],
    'mission-sea': ['Oceans cleaned', 'Forty whales turn up to look'], 'mission-sun': ['Sun back on', 'Only roosters noticed'],
  };
  OL.trips.caravan.card = 'a field'; OL.trips.coast.card = 'Portugal'; OL.trips.mountains.card = 'the Andes'; OL.trips.desert.card = 'Namibia';
  OL.trips.trains.card = 'the night train'; OL.trips.islands.card = 'Indonesia'; OL.trips.ice.card = 'Finland'; OL.trips.cruise.card = 'the top deck';
})();
