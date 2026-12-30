// Rigs, upgrades, lore and everything anybody says.
export const RIGS = {
  truck: { name: 'The Chonk-Li', kind: 'Bargain electric mini truck', from: 'Imported in a crate with a two star review', blurb: 'Two horsepower. Two seats. One of them is held on with a clamp.', best: 46.5, power: 5.4, top: 11.5, grip: 1, tough: 1, use: 1, mph: 2.24, col: 0xd8321f,
    size: [.56, .85, .95], rest: .34, rad: .29, cost: 0, quirk: { id: 'gen', name: 'Generator quit', btn: 'Pull the cord', n: 3, say: 'It thinks it tipped over. It has a point.' } },
  digger: { name: 'Tee-Moo Teeny Digger', kind: 'Mini digger from a shopping app', from: 'Add to cart. Regret later.', blurb: 'Slow, but it shoves rocks and logs out of the way. The tracks wander off.', best: 6, power: 6.6, top: 8.6, grip: 1.25, tough: 1.4, use: .82, mph: .14, col: 0xf2b417, plow: true,
    size: [.62, .7, .8], rest: .2, rad: .3, cost: 350, quirk: { id: 'track', name: 'Track walked off', btn: 'Shove it back on', n: 4, say: 'The left track has left.' } },
  dumper: { name: 'The Money Badger', kind: 'Tiny tracked dump truck', from: 'Third crate from the left', blurb: 'Not fast. Goes places you can’t even walk. Honk and the bed tips the geese out, and it hauls more cash.', best: 0, power: 7, top: 9.8, grip: 1.4, tough: 1.4, use: .85, mph: .4, col: 0xf5a30f, dump: true,
    size: [.62, .7, .9], rest: .2, rad: .3, cost: 500, quirk: { id: 'clutch', name: 'Clutch let go', btn: 'Pump the pedal', n: 3, say: 'The manual says to befriend the clutch. I think it moved out.' } },
  trike: { name: 'Popular Mayhem Trike', kind: 'Built from the back of a 1970s magazine', from: 'Found on Faceplant Marketplace', blurb: 'Fast, tippy, and the throttle has opinions. Brakes are a suggestion.', best: 6.3, power: 7.4, top: 14.5, grip: .92, tough: 1.2, use: 1, mph: 2.6, col: 0x2a63a8, tri: true,
    size: [.6, .75, 1.05], rest: .3, rad: .33, cost: 700, quirk: { id: 'stick', name: 'Throttle stuck open', btn: 'Kill switch', n: 1, say: 'There needs to be a kill switch on the bar. Oh. There is.' } },
  toy: { name: 'The Lamborgoosey', kind: 'Ages 3 to 7. Weight limit ignored.', from: 'Unmodified, except for the drill battery', blurb: 'Tiny and quick, flies off ramps. Cook the battery and it naps.', best: 73, power: 7.6, top: 13.4, grip: .95, tough: 1, use: .9, mph: 1.1, col: 0xf5c518,
    size: [.5, .42, .85], rest: .22, rad: .22, cost: 1200, quirk: { id: 'hot', name: 'Drill battery cooked', btn: 'Swap the pack', n: 3, say: 'It smells like hot pretzels and regret.' } },
};
export const UPS = [
  { id: 'motor', name: 'More watts', was: 'Way too many amps', info: 'Climbs harder, goes faster.', cost: [90, 240, 520] },
  { id: 'batt', name: 'Big boy battery', was: 'Heavier than the truck', info: 'Holds more power.', cost: [80, 220, 480] },
  { id: 'gen', name: 'Louder generator', was: 'Ambient tones of charging', info: 'Charges faster as you drive.', cost: [90, 240, 500] },
  { id: 'lift', name: 'Suspension that exists', was: 'Previously: hope', info: 'Hard landings hurt less.', cost: [80, 210, 460] },
  { id: 'diff', name: 'Welded diff', was: 'Both wheels, always, forever', info: 'The axle takes less damage.', cost: [70, 200, 440] },
  { id: 'tires', name: 'Grabby tires', was: 'Off a real vehicle', info: 'Grips in mud, sand and ice.', cost: [70, 190, 420] },
  { id: 'winch', name: 'Spare winch cable', was: 'Rated for a small canoe', info: 'One more rescue per trip.', cost: [60, 150, 300] },
  { id: 'vest', name: 'Hi-vis vest', was: 'Geese respect management', info: 'Geese give up sooner.', cost: [160] },
];
// The book fills up as you find things. "real" is the true story each joke comes from.
export const LORE = [
  { id: 'geese', name: 'The shop geese', hint: 'They work here. Say hello.', text: 'Poultry really does roam the real shop, and one guy on the crew is not a fan of the big ones.' },
  { id: 'union', name: 'Goose union rep', hint: 'Bother a shop goose ten times.', text: 'Foreman Gary now rides on your roof. It is in the contract.' },
  { id: 'plumber', name: 'Not actual plumbers', hint: 'Read the sign on the shop. Then poke it.', text: 'The sign promises pipes. Nobody here has ever fixed a pipe. People still call.' },
  { id: 'sheriff', name: 'Just the sheriff', hint: 'Leave town.', text: 'On a real attempt they pulled out right in front of a sheriff on a homemade trike. He followed for five minutes, then went home.' },
  { id: 'm63', name: 'Mile 6.3', hint: 'Get past mile 6.3.', text: 'A homemade three wheeler gave up here on its solo attempt. Half its engine quit first.' },
  { id: 'shovel', name: 'The lost shovel', hint: 'Someone dropped it on the trail, past mile 9.', text: 'The real one fell off near mile 9. They went back for it. It took a while.' },
  { id: 'ducks', name: 'Pocket ducklings', hint: 'Five are hiding along the trail.', text: 'Five real ducklings once hatched before a trip. The guess was that all five fit in one pocket.' },
  { id: 'crate', name: 'The third crate', hint: 'Tip the bed of a tiny dump truck.', text: 'Three crates of bargain machines showed up at the real shop. One held a yellow mini dump truck with a clutch and very creative instructions. It went on to win an off-road challenge.' },
  { id: 'pink', name: 'Pink dream buggy', hint: 'Look up in the forest.', text: 'The video that started it all: a pink toy car with a dirt bike engine.' },
  { id: 'bridge', name: 'Bridge of the century', hint: 'Cross the swamp.', text: 'Uncle Cliff builds a bridge so nobody gets stuck. Then somebody skips it on a bet for push-ups.' },
  { id: 'm465', name: 'Mile 46.5', hint: 'Get past mile 46.5.', text: 'The little electric car made it this far, much of it with a bent axle. The last half mile was the hardest.' },
  { id: 'burnt', name: 'Slightly burnt supercar', hint: 'Something is smoking in the desert.', text: 'They rescued a burned Italian supercar and gave it a diesel. Naturally.' },
  { id: 'm73', name: 'Mile 73', hint: 'Get past mile 73.', text: 'The real crew’s best run: stock toy cars through the Oregon desert, finished at one in the morning.' },
  { id: 'treehouse', name: 'Bicycle treehouse', hint: 'It is up a tree, in the snow.', text: 'Before the cars, one of them went viral for a treehouse with a bicycle powered elevator.' },
  { id: 'fake', name: 'Stranded fake supercar', hint: 'Near the top of the mountain.', text: 'A tiny knock-off supercar got left on top of a mountain. Getting it down became its own video.' },
  { id: 'den', name: 'Bear den', hint: 'Do not knock. Up the mountain.', text: 'They winched right past an empty one. Four people could have slept in it.' },
  { id: 'bus', name: 'The school bus', hint: 'Mile 100.', text: 'The bus camper on the mountain is real. The first 100 miles is up to you.' },
];
export const SAY = {
  start: ['100 miles or bust. Or goose.', 'Three days of mac and cheese. What could go wrong?', 'I give it a 3 percent chance. That is not zero!'],
  hit: ['That is just cosmetic.', 'Was that important?', 'It is fine. It will heal.', 'New noise. Interesting.'],
  big: ['We needed that part.', 'The tires are pointing at each other.', 'That used to be round.', 'I have made a rotation modification.'],
  air: ['Places you wouldn’t even walk!', 'We are a plane!', 'Send it!', 'My chiropractor is free today!'],
  goose: ['NOT THE GEESE.', 'Go go go go go.', 'Why are they so fast?', 'It is looking at me.'],
  on: ['IT IS ON BOARD.', 'It has teeth. Why does it have teeth?'],
  low: ['We are running out of gas. In an electric car.', 'I could run faster than this.', 'Turn off the lights. And the heater. And the radio.'],
  mac: ['Spirals! We got spirals!', 'The cheese is a powder. The powder is love.', 'This one is pea soup.'],
  gas: ['Gas for the electric car.', 'Smells like range.'], tape: ['Finally. Duct tape.', 'Tape is structural.'], donut: ['A donut the size of my head!'], trash: ['Trash bag challenge.'],
  bear: ['Bear! It wants the mac and cheese!'], bearhit: ['The bear is fine. It took the noodles.'], roll: ['The roof is also a floor.', 'Free chiropractor.'], traffic: ['Real cars are so tall.', 'Feels like a video game out here.'],
  tip: ['Special delivery!', 'Dumped him.', 'Free to a good home.'],
  winch: ['Winch it!', 'This is why we got the winch.'], water: ['The mud is load bearing.'], plow: ['Improving the road as we go.'], cone: ['Sorry about the cones.'], log: ['The tree started it.'],
};
export const ZONESAY = { forest: ['Ethanol', 'You are finally off the pavement. I started a timer for when something breaks.'], swamp: ['Uncle Cliff', 'Puddles are deep. Keep your speed up and do not feed the bears.'], rock: ['Ethanol', 'This is where diffs go to die. Go around the big ones.'], desert: ['Sherpa Stu', 'I got a great shot of you being passed by a tumbleweed.'], snow: ['Ethanol', 'Everyone told you about the storm. I told you about the storm.'], mountain: ['Uncle Cliff', 'Nice rocks up here. Bus is at the top. Save your Send for the steep bits.'] };
export const MARKS = [{ mi: 6, who: 'Mini diggers', n: '6' }, { mi: 6.3, who: 'Magazine trike', n: '6.3', lore: 'm63' }, { mi: 46.5, who: 'Little electric car', n: '46.5', lore: 'm465' }, { mi: 73, who: 'Toy supercars', n: '73', lore: 'm73' }];
export const RANK = mi => mi >= 100 ? 'Curse broken' : mi >= 73 ? 'Better than anyone, ever' : mi >= 46.5 ? 'Past the famous axle' : mi >= 20 ? 'Actually off road' : mi >= 6.3 ? 'Beat the trike' : mi >= 3 ? 'Left town' : 'Barely left the driveway';
