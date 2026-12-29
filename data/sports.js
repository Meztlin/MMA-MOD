// Sports for the pro athlete career. game: the minigame for a glory move. moves: one signature move per superpower.
// safe, glory and miss are the lines for ordinary moves. unit is what the score counts.
OL.sports = {
  football: { name: 'Football', game: 'timing', unit: 'goals', arena: 'stadium',
    safe: ['You pass sideways 40 times until the other team gets bored, then tap it in.', 'A neat, sensible goal. Your coach pats a clipboard.'],
    glory: ['You bend it round the wall, the keeper and the laws of physics.', 'Overhead kick. The crowd makes a noise that sets off car alarms.'],
    miss: ['It goes over the bar, over the stand and into a passing canoe.', 'You kick the ground. The ground wins.'],
    moves: {
      flight: 'You rise for a header and simply do not come down until you have picked your corner.', strength: 'You tap it. The ball, the net and part of the goal end up in the car park.',
      speed: 'You cross the ball, then run and head in your own cross.', invisibility: 'For two seconds, nobody is marking you. For two seconds, nobody can.',
      mind: 'The keeper is thinking "left". You are very grateful.', healing: 'You are tackled by a man like a fridge. You get up, smiling. He does not understand it.',
      rewind: 'You miss. Then you have not missed. Only you look tired.', elements: 'A small, very local gust takes the ball exactly where you were looking.' } },
  tennis: { name: 'Tennis', game: 'catch', unit: 'sets', arena: 'stadium',
    safe: ['You keep it in the court until the other person cannot.', 'You win the set on patience and other people\'s mistakes.'],
    glory: ['You dive, return it from flat on your face, and win the set from down there.', 'It clips the line. Chalk flies up like applause.'],
    miss: ['You serve four balls into the same pigeon. The pigeon is fine, and famous.', 'You swing so hard that you turn all the way round and miss twice.'],
    moves: {
      flight: 'You take the lob at the top of its arc, eleven metres up, and say sorry on the way down.', strength: 'Your serve goes through the racket, the fence and a parked van.',
      speed: 'You play the whole rally from both ends, out of politeness.', invisibility: 'They are playing a floating racket. It has a terrific backhand.',
      mind: 'Drop shot, they think. You are already standing at the net, waving.', healing: 'Five hours in, they cramp. You ask if anyone would like to start again.',
      rewind: 'You return a serve before it is served. The umpire checks his watch, then his notes.', elements: 'The wind changes ends when you do. Every time.' } },
  sprinting: { name: 'Sprinting', game: 'dodge', unit: 'heats', arena: 'track',
    safe: ['You run your own race. It turns out to be the fastest one.', 'A clean start, a tidy finish and no falling over.'],
    glory: ['You dip at the line and win by the width of an eyebrow.', 'You run the bend like it owes you money.'],
    miss: ['You go early. Then you go late. Then you go home.', 'Your shoelace, after years of loyalty, defects.'],
    moves: {
      flight: 'Nobody can prove that your feet did not touch the track. There is a slow-motion replay. It is inconclusive.', strength: 'You push off so hard that everybody else starts a metre further back.',
      speed: 'You win, go for a coffee, and come back to win again for the photograph.', invisibility: 'The finishing tape breaks all by itself. You reappear, holding both ends.',
      mind: 'You hear the starter decide to fire, a hair before the bang.', healing: 'You tear a muscle at 40 metres. By 60 it has thought better of it.',
      rewind: 'You run it eleven times. They only see the good one.', elements: 'You have a private tailwind. A flag beside you is standing straight out. The others are limp.' } },
  swimming: { name: 'Swimming', game: 'balance', unit: 'lengths', arena: 'pool',
    safe: ['Long strokes, calm breathing, a tidy turn. You touch the wall first.', 'You swim as if nobody is chasing you, and nobody catches you.'],
    glory: ['You stay under for the entire length. The crowd stands up. Then you do.', 'You find a gear you did not have. It is made of pure spite.'],
    miss: ['You breathe in at the wrong moment. You are now 4% pool.', 'You do a perfect turn, one metre before the wall.'],
    moves: {
      flight: 'You are technically above the water. By one centimetre. Nobody has brought a ruler.', strength: 'One pull of your arms empties lane four into lane five.',
      speed: 'You reach the other end while your splash is still making up its mind.', invisibility: 'They see a wake with nobody in it. Two swimmers leave the pool at once.',
      mind: 'You know who will tire, and when. You wait. You go.', healing: 'Your lungs refuse to complain. You swim the last length smiling, underwater.',
      rewind: 'You take the turn again and again until it is perfect. It takes no time at all.', elements: 'The water likes you. It gives you a small push, like a parent with a bicycle.' } },
  boxing: { name: 'Boxing', game: 'aim', unit: 'rounds', arena: 'ring',
    safe: ['You jab, step and jab. It is not a poem, but it scans.', 'You let them tire themselves out on your elbows.'],
    glory: ['One clean punch. Their gumshield orders a taxi.', 'You duck, weave, and find the gap that you saw in a dream.'],
    miss: ['You swing. They are elsewhere. You meet the corner post.', 'You lead with your chin, which was not the plan.'],
    moves: {
      flight: 'You step back over the ropes, over the front row, and return from an unexpected direction.', strength: 'You blow on them. You do it gently. They sit down.',
      speed: 'You land nine punches and straighten their collar before the bell stops ringing.', invisibility: 'They box the air for a full minute. The air wins on points.',
      mind: 'Left, left, right, they think. You are not there, not there, and then you very much are.', healing: 'They land their best punch. Your nose clicks back by itself. They look at their glove.',
      rewind: 'You have already been knocked down by this one. This time, you lean slightly to the left.', elements: 'There is a crackle, a smell of rain, and their hair stands on end. Then they fall over.' } },
  skating: { name: 'Figure skating', game: 'rhythm', unit: 'programmes', arena: 'rink',
    safe: ['Every edge clean, every landing soft. A judge nods, which is a riot by their standards.', 'You skate it exactly as you practised. Your coach cries into a flask.'],
    glory: ['Four turns in the air, one blade on the ice, not one breath in the building.', 'You improvise the ending. It is now the only ending.'],
    miss: ['You land on the wrong blade, which was somebody else\'s.', 'You finish facing the wrong way, bowing to a fire exit.'],
    moves: {
      flight: 'You do a jump with nine turns. The rulebook has no word for it. You land when the music does.', strength: 'You spin so hard that the ice is slightly warmer in the middle.',
      speed: 'You turn into a small, tasteful blur. The judges score it by the breeze.', invisibility: 'A costume skates alone, beautifully. There is not a dry eye in the house.',
      mind: 'You feel exactly which moment the whole crowd is hoping for, and you give it to them.', healing: 'You fall badly. You make it part of the dance, and by the second verse it is.',
      rewind: 'You have landed this one a hundred times. Ninety-nine of them were just now.', elements: 'Snow begins to fall, indoors, on the beat.' } },
};

// Moments in a match. The same for every sport.
OL.moments = [
  'The whistle goes. {foe} stares at you and slowly eats a banana.', 'The crowd is singing your name. One section is singing a different name, but warmly.',
  '{foe} makes a mistake. There is a gap, and it is exactly your shape.', 'It starts to rain. {foe} seems to like rain.',
  'Your legs feel heavy. Somewhere in the stand, someone you love is shouting.', '{foe} is playing the match of a lifetime, which is inconvenient.',
  'A pigeon lands in the middle of everything. Both of you wait. Then you do not.', 'You catch your own face on the giant screen. It looks braver than you feel.',
  'The noise drops away. It is just you, {foe} and the next ten seconds.', '{foe} whispers something about your haircut.',
];
// What rivals are like. edge makes them harder to beat.
OL.foes = [
  { name: 'The Iron Postman', edge: 4 }, { name: 'Dolores "The Door" Finch', edge: 8 }, { name: 'Young Barnaby', edge: -4 }, { name: 'The Twins (there is only one)', edge: 2 },
  { name: 'Magda Thunderhall', edge: 10 }, { name: 'Gentle Keith', edge: -2 }, { name: 'The Accountant', edge: 6 }, { name: 'Pip Farthing', edge: 0 },
];
// When a power fails in front of a crowd.
OL.fizzles = {
  flight: 'You leave the ground, but at an angle. A steward gets you down with a pole.', strength: 'Something snaps. It is the equipment. It is all of the equipment.',
  speed: 'You arrive long before you are ready, and overshoot into the hot dog stand.', invisibility: 'Only your legs vanish. The camera zooms in.',
  mind: '80,000 people are all thinking at once, mainly about chips. You have to sit down.', healing: 'You try to heal the tiredness out of your legs and nod off, standing up.',
  rewind: 'You go back too far, and spend a moment as last Tuesday.', elements: 'It hails, but only on you.',
};
