// The special careers. pay is yearly take-home for each rung, before standing raises or lowers it.
// needs works like a job's, plus skill: { hobby: minimum }. stat is what keeps standing up by itself.
OL.careers = {
  athlete: { name: 'Pro athlete', from: 16, to: 30, stat: 'fitness', needs: { fitness: 55, skill: { sport: 20 } },
    titles: ['Academy Hopeful', 'Reserve', 'Professional', 'Star', 'World Champion'], pay: [6000, 28000, 90000, 400000, 1400000], quit: 'Retire from sport',
    faded: 'The team forgets to renew your contract, and then forgets you.' },
  musician: { name: 'Musician', from: 16, to: 70, stat: 'happiness', needs: { skill: { music: 20 } },
    titles: ['Pub Act', 'Cult Favourite', 'Charting Artist', 'Star', 'Living Legend'], pay: [5000, 20000, 70000, 300000, 1200000], quit: 'Leave the music business',
    faded: 'Your last gig is attended by one man, who is there to fix the lights.' },
  actor: { name: 'Actor', from: 16, to: 75, stat: 'looks', needs: { skill: { acting: 20 } },
    titles: ['Extra', 'Bit Player', 'Supporting Actor', 'Leading Actor', 'Screen Icon'], pay: [6000, 22000, 80000, 350000, 1400000], quit: 'Leave acting',
    faded: 'Your agent stops calling, then turns out to have been a voicemail for months.' },
  politician: { name: 'Politician', from: 21, to: 75, stat: 'karma', needs: { diploma: true, clean: true },
    titles: ['Town Councillor', 'Mayor', 'National Representative', 'Minister', 'Head of Government'], pay: [24000, 42000, 62000, 90000, 150000], quit: 'Resign from politics',
    faded: 'Your own poster asks you to step down.' },
  business: { name: 'Business owner', from: 18, to: 80, stat: 'smarts', needs: {},
    titles: ['Founder', 'Small Business Owner', 'Company Director', 'Tycoon', 'Titan of Industry'], pay: [8000, 8000, 8000, 8000, 8000], worth: [0, 80000, 800000, 8000000, 80000000] }, // left by selling the company
  crime: { name: 'Crime boss', from: 21, to: 75, stat: 'smarts', needs: { crooked: true },
    titles: ['Crew Leader', 'Neighbourhood Boss', 'City Kingpin', 'Shadow Emperor'], pay: [22000, 60000, 160000, 500000], quit: 'Go straight',
    faded: 'Your crew holds a vote. It is very polite. You are out.' },
  royal: { name: 'Royalty', stat: 'karma', needs: {},
    titles: ['Minor Royal', 'Heir to the Throne', 'Monarch'], pay: [30000, 80000, 260000], quit: 'Give up your title',
    faded: 'The people of Lower Vessen replace you with an elected goose. The goose is doing well.' },
};
OL.climb = [40, 55, 70, 84]; // standing needed to move up from each rung

const words = s => s.split('|');
OL.made = {
  song: [words('Slow|Electric|Unpaid|Midnight|Borrowed|Lukewarm|Runaway|Sideways'), words('Kettle|Heartache|Pigeon|Summer|Umbrella|Goodbye|Trombone|Moonlight')],
  film: [words('The Last|A Quiet|Return of the|Beneath the|The Reluctant|My Cousin\'s|Four Days With the|Never Trust a'), words('Beekeeper|Submarine|Dentist|Horizon|Understudy|Lighthouse|Accordion|Baron')],
  law: words('free soup on Tuesdays|a legal limit on meetings|the right to nap|a bench every hundred metres|a ban on leaf blowers before noon|one national hat day'),
  product: words('a kettle that apologises|socks sold in threes|a silent crisp packet|an umbrella for two and a dog|a chair that says "enough"|edible instructions'),
};
