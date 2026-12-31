// ✨ What's new: one entry per release, newest first. Every release adds its entry here in the same commit
// (`npm test` fails when package.json names a version with no entry).
//   pics  -> the in-game card: one picture and a few words a young player can follow. No colons, no semicolons.
//            Leave it empty when nothing changed that the player can see.
//   notes -> for the grown-up: 2 to 5 plain lines. `npm run release` writes them into the tag, and the pushed tag
//            becomes the GitHub release (.github/workflows/release.yml).
// The card shows every entry since the version this device last opened (kept under turbodash.news).
export const NEWS = [
  {
    v: "1.83.0",
    pics: [["🧸", "Take 10 teddies to bed"], ["🎢", "Tap Stunts in Toy Track World"], ["🎩", "Win a sleepy hat"]],
    notes: [
      "Toy Track World has a Teddy run card on its Stunts tab now, with a run on every open road there.",
      "Ten teddies sit on the walls. Drive close and one hops onto the car. Touch the wall and one falls off.",
      "Medals for 5, 8 and all 10 teddies, and two new hats after 45 and 130 teddies in bed.",
      "Races and their prizes are the same.",
      "Not checked on a real tablet or phone yet. Please see if the teddies are easy to spot in time.",
    ],
  },
  {
    v: "1.82.0",
    pics: [["🐧", "Take 10 baby penguins home"], ["🧊", "Tap Tower on Glacier Rink"], ["🎩", "Win an igloo for your car"]],
    notes: [
      "Glacier Rink has a Tower tab now, with a baby penguin run on every open road there.",
      "They ride on the roof in a tower. Hold a steering button and the top one falls. Short taps keep them up.",
      "Medals for 5, 8 and all 10 penguins, and two new hats after 40 and 110 penguins home.",
      "Races and their prizes are the same.",
      "Not checked on a real tablet or phone yet. Please see if short taps feel right with real fingers.",
    ],
  },
  {
    v: "1.81.0",
    pics: [["✨", "See the best new things first"], ["🎨", "Bright paints are ones you can buy"]],
    notes: [
      "After an update the What's new card shows the three best things as big pictures. More lists the rest.",
      "In the Trophy Room only a prize that is ready is a button. Before, every prize looked like a price to pay.",
      "In the painter the colors the coins can pay are bright, and the others are dim.",
      "The button beside Drive it! says Later now. It said OK, which reads as yes.",
      "Not checked on a real tablet or phone yet.",
    ],
  },
  {
    v: "1.80.0",
    pics: [["🐠", "Win a fish bowl for your car"], ["🐙", "Then win the octopus"]],
    notes: [
      "Two hats to win in the baby fish run, after 50 and 150 fish home. Runs already driven count.",
      "A baby fish swims in the first one, a fish bowl. The second is an octopus that holds on to the roof.",
      "The Fish tab and the result card show the next hat with a bar that fills up.",
      "Fixed: on a small phone the Ice Cream shop's next hat stood against the title.",
      "Not checked on a real tablet or phone yet.",
    ],
  },
  {
    v: "1.79.0",
    pics: [["🐟", "Take 10 lost baby fish home"], ["🌊", "Tap Fish in Deep Blue"]],
    notes: [
      "Deep Blue has a Fish tab now, with a baby fish run on every open road there.",
      "Lost baby fish wait beside the road. Drive close and they swim along beside the car, home to the finish.",
      "Hitting a spiky ball scares one fish away. Each road has medals for 5, 8 and all 10 fish.",
      "Every car drives at the same calm speed there. Races and their prizes are the same.",
      "Not checked on a real tablet or phone yet. Please see if the fish are easy to spot in time.",
    ],
  },
  {
    v: "1.78.0",
    pics: [["🍨", "Win two ice cream hats"], ["🍦", "Bring ice cream to more friends"]],
    notes: [
      "Two hats to win in the Ice Cream shop, after 50 and 150 friends served. Runs already driven count.",
      "The shop and the result card show the next hat with a bar that fills up.",
      "On an upright screen 3, 2, 1 and GO! no longer cover the cars.",
      "Fixed: cars flew over tunnel roofs in Moon jumps races, and old games loaded save codes from newer ones.",
      "Not checked on a real tablet or phone yet.",
    ],
  },
  {
    v: "1.77.0",
    pics: [["🍦", "Bring ice cream to 10 friends"], ["🚧", "Steer around the cones"]],
    notes: [
      "The Ice Cream shop on Main Street (Rank 12) has an ice cream run on every open Earth road.",
      "Friends wait beside the road with an ice cream in a bubble. Drive close to a friend and a scoop flies over.",
      "Each road has 10 friends and medals for 5, 8 and all 10. Hitting a road cone costs a scoop.",
      "Every car drives at the same calm speed there. Races and their prizes are the same.",
      "Not checked on a real tablet or phone yet. Please see if the friends are easy to spot in time.",
    ],
  },
  {
    v: "1.76.0",
    pics: [["❓", "See how to win every mystery car"], ["🧱", "Smashed towers fly far away"]],
    notes: [
      "In the Garage, All cars shows a picture of what wins each mystery car, with the words and the count so far.",
      "With the game open twice on one tablet, the older copy could write over newer progress. It can no longer.",
      "16 faults found by reading the code are fixed, like race music that went on in the menus.",
      "Races, prizes and prices are the same as before.",
      "Not checked on a real tablet or phone yet.",
    ],
  },
  {
    v: "1.75.0",
    pics: [["🎢", "Do flips on the Moon in the Stunt Show"], ["🚀", "Tap in the air, then land on your wheels"]],
    notes: [
      "The Moon has a Stunts tab now. The car drives alone and scores points for long jumps, rings and flips.",
      "Three medals on each of the 8 Moon roads. Bronze is for driving through, gold takes clean flips on most jumps.",
      "A car that lands in the middle of a flip loses that jump's flips, now in Toy Track World too.",
      "Every medal and best score from Toy Track World stays as it is.",
      "Not checked on a real tablet or phone yet. Please see if the flips are easy to stop in time.",
    ],
  },
  {
    v: "1.74.0",
    pics: [["💥", "Last Car Out goes crazy after 5 wins"], ["🚚", "Catch a giant Coin Truck"]],
    notes: [
      "After 5 wins in Last Car Out, or 24 Coin Trucks caught, each race there has a twist, like giant rivals.",
      "Each win brings another one, 6 to 9 in every world, and a row of marks on the card shows how many are won.",
      "The level goes up and down as before, so the races stay as close as they were.",
      "A power-up box says what it gave, where it said ?!",
      "Not checked on a real tablet or phone yet. Please see if the giant truck leaves enough of the road in view.",
    ],
  },
  {
    v: "1.73.0",
    pics: [["👑", "Win 4 crowns and the boss goes crazy"], ["🤪", "Beat every crazy race of a boss"]],
    notes: [
      "After the fourth crown a boss comes back with a crazy race. He can be a giant, or drive on a road of coins.",
      "Each win brings another crazy race, 6 to 9 for each boss, and a row of marks shows how many are won.",
      "The first win of each one pays 3000 coins. His speed follows the car, so the race stays close.",
      "A boss beaten many times before this update starts with all of his crazy races still to win.",
      "Not checked on a real tablet or phone yet. Please see if a giant boss leaves enough room to pass.",
    ],
  },
  {
    v: "1.72.0",
    pics: [["👑", "Big new pictures on the Boss tab"], ["🦏", "Win all 4 crowns from a boss"]],
    notes: [
      "Each card on the Boss tab is one big picture now. The boss, his car and his road are in it.",
      "Last Car Out shows the last car bursting at the sign, and the Coin Truck card shows a bump with coins flying.",
      "Four crowns show how many rounds of a boss are won and how many are left.",
      "On a phone held upright the first boss could not be reached. It is the first card in the list now.",
      "Not checked on a real tablet or phone yet. Please see if the Boss tab scrolls well on a phone held upright.",
    ],
  },
  {
    v: "1.71.0",
    pics: [["🍭", "Toy roads can go to Candy Land"], ["👻", "Jungle roads can get spooky"]],
    notes: [
      "In some crazy races a toy, cloud or jungle road runs through an Earth land now, like Candy Land or the beach.",
      "The loops, clouds, vines and rivals stay the same. The land around the road and the music change.",
      "A child who loves one toy road finds something new there for about 100 visits, not 7.",
      "Not checked on a real tablet yet. Please see if a race in one of these lands stays smooth there.",
    ],
  },
  {
    v: "1.70.0",
    pics: [["🌑", "Moon roads can look like Candy Land"], ["🌊", "Sea roads can look like a farm"]],
    notes: [
      "In some crazy races a road on the Moon, in Deep Blue or on Glacier Rink looks like an Earth road now.",
      "The jumps, bubbles, ice and snowballs stay. The sky, the things beside the road and the music change.",
      "A child who loves one Moon road finds something new there for about 100 visits, not 15.",
      "The pause button is bigger on a tablet.",
      "Not checked on a real tablet yet. Please see if the bigger pause button is easy to tap and not hit by mistake.",
    ],
  },
  {
    v: "1.69.0",
    pics: [["🪐", "Your road can look like space"], ["🍭", "Or like Candy Land"]],
    notes: [
      "In some crazy races an Earth road looks like another one now, like Farm Fields in space.",
      "The bends, coins and ramps stay the same. The sky, the things beside the road and the music change.",
      "Only looks of roads the player has raced already come, so nothing new is given away.",
      "A child who loves one road has 135 more races there.",
      "Not checked on a real tablet yet. Please see if the picture stays smooth in the Crystal Caves look.",
    ],
  },
  {
    v: "1.68.0",
    pics: [["🗺️", "The Garage shows how to win each car"]],
    notes: [
      "In the Garage a car the player does not have yet shows how to get it, with big pictures and a bar.",
      "Its green button goes there, like the cup to win, the boss to beat or a race for coins.",
      "After a lost race the bright green button is Again, or an easier race. It is not Home any more.",
      "The line across the sky over Main Street is gone, and the settings gear no longer looks switched off.",
      "Not checked on a real tablet yet.",
    ],
  },
  {
    v: "1.67.0",
    pics: [["🎉", "Three crazy things at once"]],
    notes: [
      "Crazy races can have three twists at once now, like giant rivals, coins and moon jumps.",
      "They come on a road that has had all the others, so a favorite road stays new for longer.",
      "They come on Earth, the Moon, Deep Blue and Glacier Rink, and not in the 3D worlds.",
      "Not checked on a real tablet yet. Please see if a race with three twists is fun and not too much at once.",
    ],
  },
  {
    v: "1.66.0",
    pics: [["🥚", "Drive into dino eggs"], ["🌴", "Swing from vine to vine"]],
    notes: [
      "Crazy races come in Dino Jungle now too, so every world has them.",
      "Egg road has dinosaur eggs. Drive into one and a baby dino hops out and the car goes faster.",
      "Vine road has vine after vine to swing on. Each swing makes the car faster.",
      "Giant rivals, tiny cars, coins and mystery boxes come there too, and then two at once.",
      "Not checked on a real tablet yet. Please see if the 3D stays smooth and the races are fun.",
    ],
  },
  {
    v: "1.65.0",
    pics: [["🎈", "Pop three balloons to zoom"], ["🌈", "Ride one long rainbow"]],
    notes: [
      "Crazy races come in Cloud Kingdom now too, on the sky tracks the player has already won.",
      "Balloon road has balloons in rows of three. Popping the third one makes the car zoom.",
      "Rainbow ride has one long rainbow that weaves along the road. The car is faster while it stays on it.",
      "Giant rivals, tiny cars, coins and mystery boxes come there too, and then two at once.",
      "Not checked on a real tablet yet. Please see if the 3D stays smooth and the races are fun.",
    ],
  },
  {
    v: "1.64.0",
    pics: [["🧱", "Smash the toy blocks"], ["🛏️", "Bounce on big pillows"]],
    notes: [
      "Crazy races come in Toy Track World now too, on the toy tracks the player has already won.",
      "Block road has towers of toy blocks. Smashing one makes the car faster for a moment.",
      "Pillow road has big pillows that bounce the car up to coins.",
      "Giant rivals, tiny cars, coins and mystery boxes come there too, and then two at once.",
      "Not checked on a real tablet yet. Please see if the 3D stays smooth and the races are fun.",
    ],
  },
  {
    v: "1.63.0",
    pics: [["🌊", "Bubble road in Deep Blue"], ["❄️", "Snowball road on the ice"]],
    notes: [
      "Crazy races come in Deep Blue and Glacier Rink now too, on the tracks the player has already won there.",
      "Deep Blue has Bubble road. Bubbles all over the road lift the car up to a pearl.",
      "Glacier Rink has Snowball road. Big snowballs roll in, and the player steers around them or uses Turbo.",
      "Snowballs and bubbles are easier to see on every track that has them.",
      "Not checked on a real tablet yet. Please see if the new crazy races are fun and not too hard.",
    ],
  },
  {
    v: "1.62.0",
    pics: [["🌙", "Crazy races on the Moon"], ["⭐", "Drive into the fallen stars"]],
    notes: [
      "Crazy races come on the Moon now too, on the Moon tracks the player has already won.",
      "The Moon has its own twist, Star road. Stars fall all over the road, and driving into one gives a boost.",
      "Rivals in a Moon crazy race are faster than usual, so it is a close race again.",
      "The picture for two twists at once has a big plus in the middle, so it reads as both together.",
      "Not checked on a real tablet yet. Please see if the Moon's crazy races are fun and not too hard.",
    ],
  },
  {
    v: "1.61.0",
    pics: [["🚗", "Crazy races with giant rivals"], ["🌙", "Moon jumps and coin roads too"]],
    notes: [
      "From Rank 8 a race on an Earth track already won sometimes gets a twist, such as giant rivals or Moon jumps.",
      "A card shows the twist first. Not now starts the normal race. There are 8 twists, and later two at once.",
      "Rivals in a crazy race are nearly as fast as the player, so it is a close race again.",
      "An older save finds its treasure chests first, so crazy races may take a while to show up there.",
      "Not checked on a real tablet yet. Please see if a crazy race is fun and not too hard.",
    ],
  },
  {
    v: "1.60.0",
    pics: [["👒", "Beat a rival and win its hat"], ["🐶", "Your car or your pet wears it"]],
    notes: [
      "From Rank 6 a rival sometimes brings a funny hat to a race. Finish ahead of that rival to win the hat.",
      "There are 18 hats, such as a crown, a pizza and a rubber duck. A round button in the Garage changes them.",
      "From visit 17 a new player could go 15 minutes with nothing new. Now it is about 9 at most.",
      "Not checked on a real tablet yet. Please see if it is clear which car has the hat.",
    ],
  },
  {
    v: "1.59.0",
    pics: [["🛞", "Tires make you fast in turns"], ["🚀", "More Turbo with each upgrade"]],
    notes: [
      "Tires now make a car faster in turns, with sparks at the back wheels. Before, they gave no speed at all.",
      "Turbo fills faster and lasts longer with each level. Engine gives a little less than before.",
      "On the Moon the Tractor Beam no longer slows a car that flies too far.",
      "Cars with a big Engine and few other upgrades got free Tires and Turbo, so no car should feel slower.",
      "Not checked on a real tablet yet. Please see if a new level of Tires can be felt.",
    ],
  },
  {
    v: "1.58.0",
    pics: [["🏁", "See how close you were"], ["🚗", "Rivals wait more, so catch them"]],
    notes: [
      "After a lost race a small road shows how far behind the winner the car was. A tap plays it again.",
      "On Normal the rivals far ahead slow down more, so a race on the next track up is lost by about 1 second.",
      "Hard, Easy, bosses and Last Car Out race as before.",
      "Not checked on a real tablet yet. Please see if a lost race feels closer.",
    ],
  },
  {
    v: "1.57.0",
    pics: [["🔑", "Catch the running treasure chest"], ["👑", "Find 24 treasures for your sticker book"]],
    notes: [
      "From Rank 4 a treasure chest on legs sometimes runs down an Earth road. Drive into it to open it.",
      "It holds one of 24 treasures, such as a kite or a crown. They have a new row in the sticker book.",
      "In the second week a new player could go 15 minutes with nothing new. Now it is 7 at most.",
      "Not checked on a real tablet yet. Please see if the chest is easy to steer into.",
    ],
  },
  {
    v: "1.56.0",
    pics: [["🦆", "Find funny horns in your gifts"], ["🐮", "Pick your horn in the Garage"]],
    notes: [
      "Gifts now hold ten funny horns, such as a duck, a cow and a robot. Most come from Rank 4 on.",
      "The horn button in a race shows the picked horn. A button beside Driving in the Garage changes it.",
      "By the fifth visit a new player could go 16 minutes with nothing new. Now it is 7 at most.",
      "Not checked on a real tablet yet. Nobody has listened to the horn sounds, so please try a few.",
    ],
  },
  {
    v: "1.55.0",
    pics: [["🔒", "Tap a lock to see its rank"], ["⭐", "Tap a rank bar to go fill it"], ["🌳", "The gold frame is the track to win next"]],
    notes: [
      "A tap on a rank lock now opens Racer Rank, and a tap on a bar there goes to the place that fills it.",
      "New players can tap a racer name instead of typing one, and a hand points at the first power-up button.",
      "The track list has one gold frame, on the track to win next. It used to be on the hard bonus track.",
      "On an upright phone, Main Street now opens with the RACE! button in view.",
      "Not checked on a real tablet yet.",
    ],
  },
  {
    v: "1.54.1",
    pics: [["🚗", "Won on Easy? Try Normal next"]],
    notes: [
      "A win on Easy opens no new track, and nothing said so. Now the green button goes to the same track on Normal.",
      "A line on the card, the lock on the next track and the sign on Main Street all say to win on Normal.",
      "The Easier button from version 1.54.0 made this easy to run into.",
      "Not checked on a real tablet yet.",
    ],
  },
  {
    v: "1.54.0",
    pics: [["🐢", "Lost two races? Tap Easier"], ["🔧", "Faster car opens the Garage"]],
    notes: [
      "After two races with no win, the green button on the result card goes to an easier race, with its picture.",
      "A lost race also shows a Faster car button when there are coins for an upgrade. It opens the Garage.",
      "A slow test player used to lose up to 8 races in a row in the first hour. With the new button it is 4 at most.",
      "Not checked on a real tablet yet. Please look at the four buttons on the card after a few lost races.",
    ],
  },
  {
    v: "1.53.0",
    pics: [["🎁", "Surprises in your gifts"], ["🎨", "Find new paints"], ["🔥", "Find new car stickers"]],
    notes: [
      "Gifts after a race can hold a surprise, a paint or a car sticker that goes on the car with one tap.",
      "A new player finds one whenever two races in a row had nothing else new. Later they come more rarely.",
      "In the first hour a test player used to wait up to 24 minutes for something new. Now it is 4 minutes at most.",
      "Not checked on a real tablet yet. Please look at the card after a gift with a surprise.",
    ],
  },
  {
    v: "1.52.0",
    pics: [["🐼", "A panda pet at Rank 17"], ["🐥", "A chick pet at Rank 19"], ["🐾", "Find them in the Garage"]],
    notes: [
      "Two new pets. A panda comes at Rank 17 and a chick at Rank 19, each with its own sticker.",
      "They ride on the car and cheer like the others. A save already past those ranks can buy them now.",
      "They fill the last long waits before the Moon.",
      "Not checked on a real tablet yet. Please look at the Pets tab in the Garage with five pets.",
    ],
  },
  {
    v: "1.51.0",
    pics: [["🌙", "Moon tracks open one by one"], ["⭐", "Rank up to open the next"]],
    notes: [
      "The Moon opens bit by bit. Four of its eight tracks now open at Ranks 22, 23, 24 and 25.",
      "Before, all eight opened within two days, and then nothing new came for two weeks.",
      "Tracks a player has already opened stay open.",
      "Nothing here needs a check on a real tablet.",
    ],
  },
  {
    v: "1.50.0",
    pics: [["🚚", "Win the Coin Truck"], ["🏆", "Catch it 24 times"], ["✨", "It is fast in Crystal Caves"]],
    notes: [
      "The Coin Truck is now a car to win. Catching it 24 times gives it, and catches from before count.",
      "It is a Tough car and is faster on Crystal Caves. It can be painted, and a pet can ride on it.",
      "The card on the Boss tab shows how many catches are left. A player who drives it chases a red truck.",
      "The top coin of a truck far ahead is no longer cut off.",
      "Not checked on a real tablet yet. Please check that the road is easy to see over the truck.",
    ],
  },
  {
    v: "1.49.0",
    pics: [["🚚", "New chase. The Coin Truck"], ["🪙", "Bump it and coins fly out"], ["👑", "Find it on the Boss tab"]],
    notes: [
      "A new way to play called Coin Truck. It opens at Rank 14 and is on the Boss tab of every world.",
      "A truck full of coins drives ahead. Each bump makes coins fly out, and five bumps before the finish win.",
      "It has its own levels, so it stays close with any car. 15 wins give a new paint called Chocolate.",
      "The Best car badge is right more often on tracks with snow or mud.",
      "Not checked on a real tablet yet. Please try one chase on Earth and one in Toy Track World.",
    ],
  },
  {
    v: "1.48.0",
    pics: [["💥", "New race. Last Car Out"], ["👑", "Find it on the Boss tab"], ["🏆", "Win 5 times for a new paint"]],
    notes: [
      "A new way to race called Last Car Out. It opens at Rank 11 and is on the Boss tab of every world.",
      "Signs stand along the race. At each sign the last car is out, until one car is left.",
      "A win goes up one level, and the next rivals are faster. Third place or lower goes down one.",
      "Five wins give a new paint called Blaze. There are two new goals.",
      "Not checked on a real tablet yet. Please try one race on Earth and one in Toy Track World.",
    ],
  },
  {
    v: "1.47.0",
    pics: [["👽", "Rare friends on the Moon"], ["🦀", "Rare friends in Deep Blue"], ["🦣", "Rare friends on Glacier Rink"], ["📖", "Eight more stickers to find"]],
    notes: [
      "Eight more rare friends, so every world has some now. Each one is a new sticker.",
      "The Moon has an alien and an astronaut. Deep Blue has a crab, a dolphin and a seahorse.",
      "Glacier Rink has a seal with a ball, a yeti and a mammoth.",
      "A car that is still a mystery shows a big white question mark now.",
      "Not checked on a real tablet yet. Please look for one on any Moon track from Rank 23.",
    ],
  },
  {
    v: "1.46.0",
    pics: [["🐎", "Four rare friends in Toy Track World"], ["🐉", "Four that fly in Cloud Kingdom"], ["📖", "Eight new stickers to find"]],
    notes: [
      "Eight new rare friends. Each one goes along with the car for a few seconds and is a new sticker.",
      "Toy Track World has a rocking horse, a toy soldier, a jumping frog and a toy plane.",
      "Cloud Kingdom has a flying pig, a butterfly, a sky whale and a dragon.",
      "They come where a player waited longest for something new. Old saves past there find them soon.",
      "Not checked on a real tablet yet. Please look for one on Playroom Grand Prix or Rainbow Bridge.",
    ],
  },
  {
    v: "1.45.0",
    pics: [["🐒", "Four rare friends in Dino Jungle"], ["🐣", "Look for the egg that runs"], ["📖", "Each one is a new sticker"]],
    notes: [
      "Four rare friends now run beside the road in Dino Jungle, and each one is a new sticker.",
      "They are a triceratops, a flying dino, a monkey and an egg on two legs.",
      "One arrives in each rank from 46 to 49, the stretch where the least new things opened.",
      "A boss on a track that is still locked now shows which win opens it.",
      "Not checked on a real tablet yet. Please look for one on Log Bridge from Rank 46.",
    ],
  },
  {
    v: "1.44.0",
    pics: [["🦖", "A new boss, King Chomp"], ["🚗", "Beat him and win his dinosaur car"], ["🎨", "Beat him again for new paint"]],
    notes: [
      "King Chomp is the boss of Dino Jungle. He races on Volcano Night from Rank 48.",
      "His car, the Chomper, has spikes, teeth and a tail. Win it by beating him once.",
      "Beat him a second time to win the Dino Skin paint. He gets faster each round.",
      "Beating any boss for the first time now shows the car you won on its own card.",
      "Not checked on a real tablet yet. Please try one race against King Chomp.",
    ],
  },
  {
    v: "1.43.0",
    pics: [["🌴", "A new world, Dino Jungle"], ["🪢", "Swing on vines"], ["👣", "Race beside running dinosaurs"], ["🚗", "Three new cars"]],
    notes: [
      "Dino Jungle opens at Rank 45 with the Mud Tires from the Turbo Lab. Racer Rank now goes up to 50.",
      "Four tracks with mud, vines to swing on, log bridges, running dinosaurs and a volcano at night.",
      "Three cars. Buy the Dino Digger, win the Raptor Racer in the Jungle Cup, swing 60 times for the Jungle Jeep.",
      "Any player can take a peek now with More worlds on the track list.",
      "Not checked on a real tablet yet. Please try one lap of the preview and see that it runs smoothly.",
    ],
  },
  {
    v: "1.42.1",
    pics: [["🚗", "The Lunar Rover is faster now"], ["🏠", "Go home after your own track"]],
    notes: [
      "The Lunar Rover is faster. It stays the best car on some Moon tracks, not only for its first days.",
      "The card after a race on a track you built has a Home button now.",
      "The next world, Dino Jungle, is being built. It stays hidden until it is ready.",
      "Not checked on a real tablet yet. Please try Home after a race on a built track.",
    ],
  },
  {
    v: "1.42.0",
    pics: [["🐶", "Your pet is a sticker too"], ["🏁", "Tap your pet after a race"]],
    notes: [
      "The pet sits beside the car on the card after a race. A tap makes it hop and call.",
      "It rides along in the Car Wash too, and each pet is a new sticker in the book.",
      "The Shark Fin is faster on Beach Boardwalk now, and the Comet is a little faster everywhere.",
      "On a phone the car in the Garage is bigger. The Car Wash shows a hand that rubs the mud.",
      "Not checked on a real tablet yet. Please try a tap on the pet after a race, and one Car Wash.",
    ],
  },
  {
    v: "1.41.0",
    pics: [["🦌", "Look for rare friends by the road"], ["📖", "Each one is a new sticker"]],
    notes: [
      "Six rare friends now and then run beside the road on Earth, and each one is a new sticker.",
      "They are a deer, a hot-air balloon, an owl, an elephant, a dinosaur and a unicorn.",
      "They arrive one at a time from Rank 10 to Rank 20, the stretch where few new things opened before.",
      "A friend is only to see. It never changes the race, and the Replay and photos show it too.",
      "Not checked on a real tablet yet. Please look for one on Farm Fields from Rank 10.",
    ],
  },
  {
    v: "1.40.0",
    pics: [["🐾", "Get a pet in the Garage"], ["🏁", "It rides on your car and cheers"]],
    notes: [
      "The Garage has a Pets tab with a puppy, a kitten and a bunny, for coins earned by racing.",
      "The pet sits on the back of the car in every race. It cheers in jumps, when passing a car and at the finish.",
      "The first pet costs 1000 coins. The next two cost much more, to save up for between the big cars.",
      "A pet is only for fun and never makes a car faster. A tap on Ride! swaps pets.",
      "Not checked on a real tablet yet. Please buy a pet and race once on Earth and once in Toy Track World.",
    ],
  },
  {
    v: "1.39.0",
    pics: [["📺", "Watch your finish again"]],
    notes: [
      "The card after a race has a Replay button. It plays the last 5 seconds of the race again, on every track.",
      "The replay runs inside a TV frame with its sounds, then goes back to the card. The arrow stops it.",
      "It works after races, cups, boss races, Time Trials, Stunt Shows and races on home-made tracks.",
      "Not checked on a real tablet yet. Please finish a race on Earth and one in Toy Track World and tap Replay.",
    ],
  },
  {
    v: "1.38.0",
    pics: [["📖", "A sticker book in the Trophy Room"], ["🐄", "New things in races give stickers"]],
    notes: [
      "A sticker book sits on the Trophy Room shelf. It fills as the player sees new things in races.",
      "Each world, rain and snow, each boss and the animals beside the road give a sticker. The rest show in gray.",
      "New stickers pop up beside the result card, and the Trophy Room glows until the book is opened.",
      "An older save starts with the stickers for everything it already raced. Rain and snow wait to be found again.",
      "Not checked on a real tablet yet. Please finish a race and open the book in the Trophy Room.",
    ],
  },
  {
    v: "1.37.0",
    pics: [["📸", "Your pictures hang in the Trophy Room"], ["👆", "Tap one to see it big"]],
    notes: [
      "Every picture taken with the big camera button in a paused race now also hangs on a wall in the Trophy Room.",
      "The wall keeps the last 12 pictures, newest first. A tap opens one big, and the arrows step through the rest.",
      "The pictures are kept apart from the save, so a full wall never stops the game from saving.",
      "Not checked on a real tablet yet. Please take two pictures in a race and find them in the Trophy Room.",
    ],
  },
  {
    v: "1.36.1",
    pics: [["⏸", "Pause fits on every screen"], ["🏠", "Home is easy to see"]],
    notes: [
      "On an upright phone, and on a small phone with a full top bar, the race's pause button is back on the screen.",
      "The pause card hides the race's buttons, its three buttons are one size, and Home has a clearer house.",
      "A new check builds 100 tracks and races each one. Every track the builder lets you make can be finished.",
      "Not checked on a real tablet yet. Please pause a race on a phone held upright.",
    ],
  },
  {
    v: "1.36.0",
    pics: [["📷", "Pause and take a picture"], ["👆", "Drag to look around the car"]],
    notes: [
      "The pause card has a Photo button. It shows the race with only a few big buttons on it.",
      "A finger drags the camera around the car, and the plus and minus buttons bring it closer or farther.",
      "The big camera button flashes and saves the picture to the tablet as a download.",
      "Not checked on a real tablet yet. Please take a picture and find it in the gallery or Downloads.",
    ],
  },
  {
    v: "1.35.0",
    pics: [["🎨", "Paint the body, roof and wheels"], ["⭐", "Drag stickers anywhere"]],
    notes: [
      "The Garage's Paint button opens a car painter. The body, the roof and the wheels each get their own color.",
      "A tap puts a sticker on the car, up to six. A finger drags it anywhere on the back, or off to take it away.",
      "The new colors and stickers show in every race, in the 3D Toy Track World too. Old stickers are kept.",
      "Not checked on a real tablet yet. Please drag a sticker with a finger and race the painted car.",
    ],
  },
  {
    v: "1.34.0",
    pics: [["📱", "Share your track"], ["🎁", "Get a friend's track"]],
    notes: [
      "A finished track in the builder has a share button. It shows a picture code and a short code.",
      "A phone camera opens the picture code. The game puts the track on My tracks and opens it.",
      "My tracks has a Type a code button for grown-ups. A mistyped code is always caught.",
      "The back button is easier to tap on an upright phone. A long title no longer covers it.",
      "Not checked on a real tablet yet. Please share a track and scan its picture code with a phone.",
    ],
  },
  {
    v: "1.33.0",
    pics: [["🏔️", "Build a hill"], ["☁️", "Bounce on a cloud"], ["🌟", "Ride a rainbow"]],
    notes: [
      "The track builder has a new hill piece. Once Cloud Kingdom is open, it also has a bouncy cloud and a rainbow.",
      "A cloud piece bounces a car in any lane, and the car lands before the next jump or loop.",
      "A picture card shows new pieces the first time they appear.",
      "Not checked on a real tablet yet. Please build a track with a hill and race on it.",
    ],
  },
  {
    v: "1.32.0",
    pics: [["💾", "Your tracks are kept"], ["👆", "Tap one to race it again"]],
    notes: [
      "Tracks built in Toy Track World are kept now. Every track raced goes on a My tracks shelf, up to 10.",
      "Tap a track on the shelf to race it again or change it. The newest is first, and the oldest makes room.",
      "The result card of a built race shows a picture of the track.",
      "Not checked on a real tablet yet. Please build two tracks, close the game, and see that both are still there.",
    ],
  },
  {
    v: "1.31.0",
    pics: [["🔧", "Build your own track"], ["🏁", "Then race on it"]],
    notes: [
      "Toy Track World has a new Build tab. Tap pieces onto the floor to lay a track, then race on it right away.",
      "Six pieces from straight to loop. The tray only offers pieces that can still close the track.",
      "A built track pays no coins and is not kept after the game closes yet. Saving tracks comes next.",
      "Not checked on a real tablet yet. Please try building a track and racing on it.",
    ],
  },
  {
    v: "1.30.0",
    pics: [["🎈", "New car Cloud Puff"], ["☁️", "Bounce on clouds to win it"], ["🪙", "Brighter coins"]],
    notes: [
      "Cloud Kingdom now has its own special car, the Cloud Puff. Bouncing on 35 clouds earns it.",
      "Its power is a zoom after every landing in Cloud Kingdom, about as strong as the other special cars' powers.",
      "Coins in Toy Track World and Cloud Kingdom are a brighter gold. They looked brown before.",
      "Not checked on a real tablet yet. Please look at the coins and at a landing with the Cloud Puff.",
    ],
  },
  {
    v: "1.29.0",
    pics: [["☁️", "New world Cloud Kingdom"], ["🌟", "Stay on the rainbow to zoom"], ["🦘", "Clouds bounce you up"], ["💨", "Wind pushes your car"]],
    notes: [
      "A new 3D world, Cloud Kingdom, opens at Rank 40 with the Sky Balloon research. Racer Rank now goes to 45.",
      "Four sky tracks with rainbows that speed the car up, clouds that bounce it and wind to steer against.",
      "It has a cup, a boss called Queen Nimbus and three new cars. Past Rank 40, the Sky Balloon is in the Lab.",
      "Not checked on a real tablet yet. Please try Windy Heights and see if steering against the wind feels fair.",
    ],
  },
  {
    v: "1.28.2",
    pics: [["🏁", "Top rank shows full bars"], ["🪙", "Red price means save up"]],
    notes: [
      "At the top of Racer Rank the four bars now show full with a check, with no count to a rank that cannot come.",
      "In the Garage, a price the player cannot pay yet is red on the All cars grid and under paints and stickers.",
      "The career check now proves each world lasts at least 7 days. That finishes Bigger worlds.",
      "Not checked on a real tablet yet. Next comes a new world, Cloud Kingdom.",
    ],
  },
  {
    v: "1.28.1",
    pics: [],
    notes: [
      "On a tablet or phone that cannot show 3D, Toy Track World is now hidden with its cars, goals and research.",
      "On such a device Racer Rank stops at 35, so no gauge waits on a world it cannot show.",
      "With four worlds or more, the world buttons on a phone or tablet show only their pictures.",
      "Not checked on a real device yet. A device that shows 3D should look and play the same as before.",
    ],
  },
  {
    v: "1.28.0",
    pics: [["🎢", "Stunt Show in Toy Track World"], ["🚀", "Tap in the air to flip"], ["🥇", "Win medals for stunts"]],
    notes: [
      "Toy Track World has a new Stunts tab. The car drives alone and scores points for loops, jumps and flips.",
      "In a stunt run the rocket button flips the car in the air. A whole flip scores, half a flip wobbles.",
      "Each toy track has a bronze, a silver and a gold medal, and each new medal pays coins once.",
      "Not checked on a real tablet yet, so please try a flip on Toy Box Jump and see if the timing feels fair.",
    ],
  },
  {
    v: "1.27.0",
    pics: [["🧸", "Four new toy tracks"], ["📦", "Jump over the toy box"]],
    notes: [
      "Toy Track World has four new tracks, each with something new, such as two loop-the-loops in a row.",
      "On Toy Box Jump the car flies over a big open toy box. On Choo-Choo Chase a toy train races beside the track.",
      "Bedtime Dash is raced in the playroom at night, with glowing stars on the walls and the headlights on.",
      "Popups such as BOOSTER and BAM stay clear for longer, so two at once can both be read.",
      "Not checked on a real tablet yet, so please try Bedtime Dash and the big jump on the tablet.",
    ],
  },
  {
    v: "1.26.0",
    pics: [["🧊", "Four new tracks on the ice"], ["⛄", "Steer around the snowballs"]],
    notes: [
      "The Glacier has four new tracks, each with something new to see, such as penguins sliding toward the road.",
      "On Snowball Roll big snowballs roll onto the road and stop, so steer around them.",
      "Ice Bridge crosses deep cracks in the ice. Snowstorm Run is raced in a storm with the headlights on.",
      "The headlights now light up the road ahead. The Snow Cat comes after 100 drift boosts instead of 120.",
      "Not checked on a real tablet yet, so please try Snowball Roll and Snowstorm Run.",
    ],
  },
  {
    v: "1.25.0",
    pics: [["🌊", "Four new tracks under the sea"], ["🌀", "Steer away from whirlpools"]],
    notes: [
      "The Ocean has four new tracks, each with something new to see, such as sea turtles swimming over the road.",
      "On Whirlpool Way a whirlpool pulls the car in and spins it round, so steer away from it.",
      "Sunken Ship drives right through old ships. Midnight Zone is so deep that the headlights come on.",
      "A locked track shows the track to win first in its own colors on a white badge.",
      "Not checked on a real tablet yet, so please try Whirlpool Way and see how the pull feels.",
    ],
  },
  {
    v: "1.24.1",
    pics: [["🏆", "Best badges pick the fastest car more often"], ["🔊", "Tap the speaker to hear what is new"]],
    notes: [
      "The Best badge now knows what each special car's power is worth on each track, early on and later.",
      "A Tough car counts as faster on Glacier snowbanks, so the Snow Cat keeps its badge on Aurora Pass.",
      "The What's new card has a speaker button, and long lists show in two columns so nothing is hidden.",
      "Not checked on a real tablet yet, so please open What's new after the update and tap the speaker.",
    ],
  },
  {
    v: "1.24.0",
    pics: [["🌙", "Four new tracks on the Moon"], ["🌠", "Drive through a star to zoom"]],
    notes: [
      "The Moon has four new tracks, each with something new to see, such as rockets taking off beside the road.",
      "On Meteor Shower stars fall onto the road, and driving through one gives a boost.",
      "Big Crater Jump throws cars high over deep craters. Dark Side Dash is raced with the headlights on.",
      "Not checked on a real tablet yet, so please try Meteor Shower and Big Crater Jump.",
    ],
  },
  {
    v: "1.23.0",
    pics: [["🦘", "Special cars get a push in their own world"], ["🏆", "The Best card shows the car you drive"]],
    notes: [
      "The Moon Hopper springs ahead after a Moon landing. A water current pushes the Deep Diver forward.",
      "The Snow Cat smashes through snowbanks and zooms off. Each special power now wins time at home.",
      "The Best card shows a small picture of the car being driven next to its name.",
      "Not checked on a real tablet yet, so please try a special car in its own world and see how the push feels.",
    ],
  },
  {
    v: "1.22.0",
    pics: [["🏠", "Some cars zoom on a track of their own"], ["🎄", "Main Street dresses up for the holidays"]],
    notes: [
      "Six Earth prize cars, such as Fire Dash and Rocket Rex, each have a home track where they are a little faster.",
      "Now every car in the game is the best car somewhere at some point.",
      "Main Street dresses up in fall, in winter and in early July. A tap on the big decoration makes it jump.",
      "Not checked on a real tablet yet, so please look at the decorated Main Street and a home car in the Garage.",
    ],
  },
  {
    v: "1.21.0",
    pics: [["⚡", "Every track has a ⚡, 🛞 or 💪 sign"], ["🚗", "A car with the same sign zooms there"]],
    notes: [
      "Every track now shows a round sign, Fast, Grippy or Tough, and a car of that kind is a little faster there.",
      "So the top cars each have their own tracks, and the Best badge no longer names one car everywhere.",
      "A world's own cars get a bigger home bonus. The Boost Buggy's booster power is smaller.",
      "Not checked on a real tablet yet, so please look at the track signs and the car kinds card that opens once.",
    ],
  },
  {
    v: "1.20.0",
    pics: [["👋", "Press back to go back or to stop"], ["🚗", "See how close the next car is"]],
    notes: [
      "The back button now goes back a screen, closes cards and pauses a race.",
      "On Main Street the back button asks Stop playing first.",
      "Each world's track list shows its special car still to win and how many are collected.",
      "Not checked on a real tablet yet, so please try the back button on Main Street and in a race.",
    ],
  },
  {
    v: "1.19.0",
    pics: [["🚗", "Win a new car in every world"], ["🦘", "The Moon Hopper jumps extra high"]],
    notes: [
      "Four new special cars, one per world, won by playing there.",
      "Moon rings, Deep Blue pearls, ice drift boosts and Toy loops count toward them.",
      "Each has a power at home. Higher jumps, no current push, no slide on ice, longer boosters.",
      "The Garage shows how many are still needed, and a New car card shows when one is won.",
      "Not checked on a real tablet yet, so please look at the New car card and the Moon Hopper.",
    ],
  },
  {
    v: "1.18.0",
    pics: [["🔊", "Tap the speaker to hear a card"]],
    notes: [
      "A round yellow speaker button on the picture cards reads the card aloud. A second tap stops it.",
      "It only uses a voice that lives on the tablet, never an online one, and hides when there is none.",
      "A new picture check also guards a Toy Track World race frame before each release.",
      "Not checked on a real tablet yet, so please tap the speaker on the car kinds card in the Garage.",
    ],
  },
  {
    v: "1.17.0",
    pics: [["🏆", "See your best car for each track"], ["🚗", "The Garage shows where a car is best"]],
    notes: [
      "A yellow Best pill on a track card shows which of the player's cars is faster on that track.",
      "The Garage shows the tracks where each car is the best pick. A Moon car on Moon tracks is the usual find.",
      "The race sim checked every Best pick, so it never asks for a swap to a slower car.",
      "A new picture check guards the race pictures of all four classic worlds before each release.",
      "Not checked on a real tablet yet, so please look at the Best pill on the track cards.",
    ],
  },
  {
    v: "1.16.0",
    pics: [["⚡", "Fast cars zoom on straight roads"], ["🛞", "Grippy cars turn well"], ["💪", "Bumps don't slow Tough cars much"]],
    notes: [
      "Every car is now Fast, Grippy or Tough, and each kind has a good side and a cost.",
      "Fast is quicker on top but slides on curves. Grippy holds curves but is a bit slower.",
      "Tough loses less speed on bumps but starts slower. A pill in the Garage shows each car's kind.",
      "Re-checked with the race sims and the career run. Every track and boss round can still be won.",
      "Not checked on a real tablet yet, so please feel how a Fast car slides and look at the Garage pill.",
    ],
  },
  {
    v: "1.15.1",
    pics: [["🪙", "See all your race coins added up"], ["😠", "See who you beat"], ["🧸", "An arrow shows your toy car"]],
    notes: [
      "The result card shows one coin total, and the rival of the week's line shows that rival's face.",
      "In Toy Track World an arrow points at the player's car at the start, and the power-up boxes stay upright.",
      "Tidier Lab, Garage, Main Street and track cards, and upright phones fit better.",
      "Not checked on a real tablet or phone yet, so please look at the Toy Track World start and the result card.",
    ],
  },
  {
    v: "1.15.0",
    pics: [["👑", "Bosses you beat race you again, faster"], ["🎨", "Win Round 2 for a new paint"], ["🪙", "More coins each round"]],
    notes: [
      "Beaten bosses come back for Round 2, 3 and 4, a little faster each time and for more coins.",
      "Winning Round 2 against a boss gives that boss's own shiny paint for the garage.",
      "Every boss already beaten in an old save is ready for Round 2.",
      "On short screens the buttons after picking a gift no longer hide under the card.",
      "Not checked on a real tablet yet, so please look at the boss card and the boss rematch on the tablet.",
    ],
  },
  {
    v: "1.14.0",
    pics: [["😄", "Rivals smile when they beat you"], ["😠", "They frown when you beat them"], ["📯", "Tap a face. It honks!"]],
    notes: [
      "The rivals have faces. Each one pops up over their car before a race starts.",
      "After a race a row of faces shows who finished where. Rivals ahead smile and rivals behind frown.",
      "Tap a face on that row and that rival honks back.",
      "Not checked on a real tablet yet, so please look at the faces over the cars at the start.",
    ],
  },
  {
    v: "1.13.0",
    pics: [["🎯", "Beat the rival of the week"], ["🪙", "Beat them for more coins"]],
    notes: [
      "A rival of the week. One of the five named rivals races in every race and cup, with a target over the car.",
      "Finishing ahead of them pays extra coins and makes them a little faster, up to five times a week.",
      "A new week brings the next rival. The rival never outgrows a car that can win the track.",
      "Not checked on a real tablet yet, so please look at the target over the rival and the new rival card.",
    ],
  },
  {
    v: "1.12.1",
    pics: [["🧸", "Cars in the way turn see-through"], ["🏙️", "A bigger town on a tall screen"]],
    notes: [
      "In Toy Track World the camera stays closer behind your car, and a rival in the way turns see-through.",
      "Main Street fills the screen when the tablet is held upright, and Lab benches take less room.",
      "Small word fixes in the Garage and on the track cards.",
      "Rivals no longer slow down to wait for a car that drives on the grass.",
      "Not checked on a real tablet yet, so please look at the Toy Track World camera on loops and jumps.",
    ],
  },
  {
    v: "1.12.0",
    pics: [["📯", "Tap the horn. Rivals honk back!"], ["🔬", "Lab cards say what they do"]],
    notes: [
      "A new horn button sits above the left arrow. Tap it and the closest rivals honk back.",
      "Turbo Lab cards have a short line that says what each one does, full prices, and MAX! when finished.",
      "The steering arrows have a dark rim, so they show on snow and in Toy Track World.",
      "Not checked on a real tablet yet, so please look at the horn button next to the left arrow.",
    ],
  },
  {
    v: "1.11.4",
    pics: [["✨", "This card shows what is new"]],
    notes: [
      "A What's new card on the title screen lists the changes since this tablet last played.",
      "Every release now makes a GitHub release, so you get an email for each one.",
      "New install and update tests run before every release.",
      "The app icon has its own Android version, so the car is no longer cut off.",
    ],
  },
  {
    v: "1.11.3",
    pics: [["📖", "Shorter words on the signs and cards"]],
    notes: [
      "Plainer words on screen, with no colons in game text.",
      "Racer Rank asks for a small next step, and Rank up sits above the gauges.",
      "The screen sweep and a new word test now flag hard wording.",
    ],
  },
  {
    v: "1.11.2",
    pics: [],
    notes: [
      "Nothing changes in the game itself.",
      "One command now runs every check, and a release cannot be built until it passes.",
      "A new command checks every screen at 7 sizes by itself.",
    ],
  },
  {
    v: "1.11.1",
    pics: [["🚀", "Boost pads and puddles are back on the road"], ["🧸", "The play rug is back in Toy Track World"]],
    notes: [
      "Boost pads, puddles, currents, crosswalks, skid marks and ice shine are drawn on the road again.",
      "The Toy Track World play rug is back.",
    ],
  },
  {
    v: "1.11.0",
    pics: [["🏠", "Cars are faster in their own world"], ["⭐", "Stars shine in the night sky"]],
    notes: [
      "Every world's own cars are 5% faster there.",
      "Toy Track World no longer needs the Toy Racer on Normal.",
      "Stars, haze, tunnel exits and snow look better.",
    ],
  },
];

const BEST = 3;   // v1.81 the pictures a child sees first. The rest is behind More
const parts = v => String(v).split(".").map(n => parseInt(n, 10) || 0);
export function cmpVersion(a, b) {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}

/* The entries to show on a device that last opened version `seen` and now runs `now`.
   No `seen` yet: a player who has raced before gets the newest entry, a brand-new player gets nothing. */
export function unseen(seen, now, hasPlayed, list = NEWS) {
  const shown = list.filter(n => n.pics.length && cmpVersion(n.v, now) <= 0);
  if (!seen) return hasPlayed ? shown.slice(0, 1) : [];
  return shown.filter(n => cmpVersion(n.v, seen) > 0);
}

/* the card in one look (v1.81): the first picture of each of the newest three releases, since an entry names its best thing first. With fewer releases their other
   pictures fill the three. all: every line since then, newest first and each once, for the More button (null when the three are all there is). The three stand there too: a second line such as "Tap one to see it big" says nothing without its first */
export function newsCard(list) {
  const all = list.flatMap(e => e.pics.map((row, k) => ({ row, k }))), best = all.filter(q => q.k === 0).slice(0, BEST);
  for (const q of all) if (best.length < BEST && !best.includes(q)) best.push(q);
  const rows = all.map(q => q.row), once = rows.filter((r, i) => rows.findIndex(o => o[1] === r[1]) === i);
  return { best: best.map(q => q.row), all: once.length > best.length ? once : null };
}
