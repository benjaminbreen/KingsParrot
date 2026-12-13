// Each scheme holds the case title, the prize, the deduction, the discovery
// under lock, and the two endings. Witnesses follow the day in order.
// Slips belong to the three windows and still make sense if taken out of order.
const plot = (scheme, witnesses, slips) => ({ scheme, witnesses, slips })

export const plots = {
  lisbon: [
    plot(
      [
        'Half the household',
        'a forged licence',
        'The courier sells a licence, then reports the buyer for flying without permission. Under the April grant, the informer stands to take half the buyer’s property.',
        'Fold it along the crease. The licence on one side lines up with a denunciation on the other. Even the ink is the same.',
        'You read out the list of goods in the royal voice. A widow recognises her silver spoons. She brings one along to stir the pot of paste in which the licences end their days.',
        'The courier must buy every songbird at market and let it go. You keep half the licence, the half with the signature. It may prove useful.',
      ],
      [
        'A man below is taking orders for private flights. Before he agrees to a price he wants to know how many rooms each customer has at home.',
        'An inventory of a widow’s house lies folded into a copy of the grant. Six chairs, two beds, eight silver spoons. Somebody has divided each figure by two.',
        'A visitor has left a licence on Joaquim’s desk. The priest’s name is there in a handsome hand. Turn it over. You can feel the pricks of a tracing pin.',
      ],
      [
        'On Leonor’s proof a customer has pencilled a correction. Leave a space for the purchaser’s name. Set the line giving permission to fly in much larger type.',
        'Among the yard accounts, an order for a hired room. It must have a window low enough for a witness to see who goes up.',
        'Simão has drawn a line between two signatures. The widow who paid for a lesson this morning already has an accusation against her. The lesson is tomorrow.',
      ],
    ),
    plot(
      [
        'A berth to Vienna',
        'a book of passage tickets',
        'The courier has sold berths on a flying ship to Vienna. The passengers have seen a fine picture. They have yet to see the ship.',
        'There is a little map on each ticket. The outward journey takes you past the moon. For the return you must make your own arrangements.',
        'You call for the passengers to board. A shipwright carries the entire vessel down the quay under one arm. A very small girl gets her fare back and asks to keep the ship.',
        'The courier pays to free a stall full of finches. They take the first stage of the Vienna route together, then turn back for a fig tree.',
      ],
      [
        'A woman at the back has brought a trunk. When the paper globe comes down she looks at it for a long time. Then she sits on the trunk.',
        'The queen’s invitation to fly has become the talk of the gallery. In the passage a child is being measured to see if she qualifies for half fare.',
        'A seating plan has been pinned over the flying ship. The best cabins are in the beak. A small sum secures a window in either nostril.',
      ],
      [
        'Leonor’s customer wants a view of Vienna on every ticket. A little sketch in the margin shows a church spire with a flying ship caught on it.',
        'Manuel’s order lists twenty berths, a dining table and two ladders. The dimensions are in inches. The whole thing must fit under a hat.',
        'A petition to the chancery bears the names of six travellers. All six have paid extra to sit beside the pilot.',
      ],
    ),
    plot(
      [
        'The price of wheat',
        'a false bill of lading',
        'Bakers are selling their stores cheap before the promised wheat arrives by air. The courier’s partner is buying the lot. Tomorrow the bakers will have to buy it back.',
        'The bill gives the weight of the wheat down to the ounce. A small correction in the margin allows for the pilot having eaten breakfast.',
        'You call out the two prices in turn until every baker in earshot puts down a sack. The only wheat that changes hands is a saucerful set out for you.',
        'The courier buys the songbirds out of their cages. You lead them to the grain loft. By the time the merchant finds a ladder the partnership has acquired a hundred hungry mouths.',
      ],
      [
        'A rumour goes round that the first voyage will bring home a mountain of wheat. A baker’s boy abandons a perfectly good roll to run and tell his master.',
        'A broker slips out of the gallery with a handful of offers for the bakers’ grain. You catch a glimpse of the price. It is less than the cost of the sacks.',
        'Somebody has put a little pile of wheat on each wing of the drawing. When you eat one pile the ship lists badly to port.',
      ],
      [
        'The printer’s copy promises a cargo of wheat by air before sunrise. A note in the margin orders a handbill for every bakehouse in Lisbon.',
        'A chalky slip from the shipyard gives a tally of sacks brought in by cart. Beside each load the carter has written the name of a baker.',
        'On the back of a customs form a merchant has worked out two prices for the same wheat. Tomorrow’s price is three times today’s.',
      ],
    ),
    plot(
      [
        'Twenty-four papagaios',
        'a bill for twenty-four papagaios',
        'A merchant has paid for twenty-four talking parrots. The courier will deliver twenty-four paper kites. In Portuguese the same word will do for either.',
        'In a careful hand the buyer has added a condition. Each bird must be able to ask for its supper. At last, a matter on which you can give expert testimony.',
        'You recite the supper clause. The buyer makes the courier wait beside the kites until one of them asks to be fed. Towards evening you take pity and ask for two.',
        'The courier empties the market cages at considerable expense. Twenty-four kites go up over Lisbon. The newly freed birds spend the afternoon untying them.',
      ],
      [
        'There is talk of all the wire and paper the priest has bought. You hear the word papagaio and answer. The crowd looks up at the wrong bird.',
        'A merchant’s interpreter practises a word in the gallery. Papagaio. He holds out a finger. A page helpfully hands him the end of a string.',
        'Beside the drawing of a winged ship lies a sample tail. It is red, a yard long and tied in bows. You try it on in private.',
      ],
      [
        'The compositor has written two questions across the order for twenty-four papagaios. How many colours? Must the beaks open?',
        'Manuel has cut twenty-four light wooden crosses. A sketch on the order shows how to stretch the paper over each frame and where to tie the line.',
        'A foreign merchant has asked Simão for help. His purchase agreement says papagaios. The separate list of provisions calls for fruit, seed and a man to teach them Dutch.',
      ],
    ),
    plot(
      [
        'Ashes of the first flight',
        'a packet of scorched paper',
        'Collectors will pay well for a fragment of the globe that caught fire at the palace. The courier has found a way to keep that little globe in stock all year.',
        'You recognise a piece of a printed wing. Three packets further down, the same wing again. Each has been singed in a slightly different place.',
        'You spread the fragments out on the quay. Sixteen identical tails, nine left wings and a price list for onions. The collectors have a splendid time fitting them together.',
        'The courier buys the caged birds their freedom. A linnet takes the first flight. A second linnet takes it again. You issue each a small paper certificate.',
      ],
      [
        'A spectator is offering money for a scrap of the globe that burned at an earlier trial. Three hands reach into three different pockets.',
        'A page lets you peep into a little folded paper. A black flake sits inside. The page traded a week’s wages for it and is afraid to sneeze.',
        'From the roof you can see a courtyard where a figure sits trimming paper. Every few minutes a fresh batch of little black squares goes out to cool.',
      ],
      [
        'A request in a narrow hand asks Leonor to save every spoiled sheet, especially the drawings of flying machines. The customer will take them by the basket.',
        'Manuel has been asked for a box with a hundred little compartments. Each must be just big enough for a scrap of paper and a pinch of ash.',
        'The clerk has put two certificates together. Both owners have paid for the very spot on the globe where the candle first caught.',
      ],
    ),
  ],
  london: [
    plot(
      [
        'Salvage by the yard',
        'a forged salvage receipt',
        'The Company is still asking whether the queen’s crown can be found. A broker and a courier are already selling shares in its recovery.',
        'The receipt says the salvager signed in London on 19 January. According to his own account, he spent that day on a rock off Scilly.',
        'You give the date in Creed’s voice. A dozen gentlemen who were certain of riches discover a sudden interest in geography. One wants to know how far a man can swim in a day.',
        'The courier spends the proceeds on the freedom of a cage of larks. One lands on the broker’s hat. The broker asks how much of it he owns.',
      ],
      [
        'As Creed tells of the wreck, a stranger at the door offers a merchant a little twist of paper. It contains a single peppercorn and a price in guineas.',
        'An offer to sell a share in a royal gift lies under a bench. A scrap pinned to it promises proof from one of the men who survived the wreck.',
        'At the Crown a buyer orders a drink for the brave man who brought the queen’s treasure ashore. The drink is still there when the candles burn down.',
      ],
      [
        'Nan has copied an order for Charles Aston to search for a crown. Beside it she has pinned a broker’s notice announcing its safe recovery.',
        'Kit’s reckoning shows a dozen buyers. Each has subscribed for a quarter of the proceeds of one crown.',
        'A note for Tom asks him to find a witness who saw the salvager sign in London on 19 January. The fee goes up twice in the margin.',
      ],
    ),
    plot(
      [
        'The empty names',
        'a false commission',
        'The Company requested a commission of inquiry with the names left blank. A courier has copied the form and is selling seats on the inquiry.',
        'Six places for names. Five filled in, one left open. In the fold there are seventeen separate payments for that last vacancy.',
        'In your grandest voice you summon the sixth commissioner. Seventeen men step forward. The seventeenth, seeing the others, steps smartly back again.',
        'The courier spends the appointment fees to free the birds at market. Your new commission of inquiry meets on a roof and votes unanimously to go through the gutters.',
      ],
      [
        'At the next table two men who have never been to sea are discussing the wreck. Each has heard there is one place left on the inquiry.',
        'While Brouncker takes Pepys by the hand, a man in the corridor practises a handshake with his own left hand. He expects an appointment of his own.',
        'A supper guest is trying out the sound of Commissioner under his breath. You try it too. Three heads turn.',
      ],
      [
        'Nan’s copy of the Company request leaves room for the commissioners’ names. A second sheet, on cheaper paper, has the same spaces ruled in.',
        'Kit has added a column for fees beside the names of gentlemen keen to go to Scilly. Every entry bears the number six.',
        'A bundle of instructions asks Tom to deliver a different letter to every applicant. Each is to come alone and tell the others the place is taken.',
      ],
    ),
    plot(
      [
        'A brass fortune',
        'a purse of altered tokens',
        'The courier is selling tavern tokens as warrants for twenty pounds. The money in Aston’s orders is a possible reward for one helpful official on Scilly.',
        'Someone has filed the value off the backs. One halfpenny has escaped the file. You turn it in the light and there is the tavern keeper’s name.',
        'You drop the purse on the bar. The keeper agrees to give the brass its full value. After a long division the investors sit down to share an egg.',
        'The courier pays good silver to open the cages in the market. You drop a little brass crown into each empty one. For once the prices are about right.',
      ],
      [
        'Two boys under the dinner table are trading little brass crowns. They will be worth twenty pounds apiece, says the older one, as soon as they reach Falmouth.',
        'A visitor holds a token to the light. The crown is clear enough. On the other face all you can see is a set of very fine scratches.',
        'A customer tries to pay for supper with a royal warrant. The keeper reaches into the till and lays out six identical crowns.',
      ],
      [
        'In Nan’s copy of the orders, the words allowing the deputy governor up to twenty pounds have been underlined. Only the sum appears on the scrap tucked inside.',
        'Kit has the account of a man who bought up a bag of small change near the Exchange. His only other purchase was a fine file.',
        'Tom’s delivery list sends the buyers to Falmouth with their brass. A last instruction tells him to keep them well away from the Crown Tavern.',
      ],
    ),
    plot(
      [
        'A bottle of nothing',
        'a certificate for a perfect vacuum',
        'The courier is selling sealed bottles said to have passed through Hooke’s air pump. Customers pay by the pint for the air that ought to be missing.',
        'The certificate bears a promise to replace the contents if any escape. A very small spider is alive and busy inside the sample bottle.',
        'You put the bottle in the window. By morning the spider has built a web across the neck. Admission to see the first creature to thrive on nothing is a penny.',
        'The courier pays a bird seller to open every cage on his cart. The freed birds take possession of a great deal of London air at no charge.',
      ],
      [
        'A stranger at dinner is paying a penny for every empty bottle. He holds each one up to the window to make sure there is nothing in it.',
        'A man at the back flinches as the light goes out. He rushes off with a basket of bottles. You have watched the pump all afternoon. None of them went near it.',
        'A customer draws the cork on a bottle. The seller claps both hands over the mouth and demands payment for the damage.',
      ],
      [
        'On a scrap in Nan’s wastebasket a customer has tried out grand names for a new commodity. The last attempt reads Air of Gresham College, Entirely Removed.',
        'The factor’s bill charges twice as much for a quart of nothing as for a pint. A further charge covers the cork.',
        'Tom’s instructions send the empties straight from the tavern cellar to the buyers. The only stop is for a ribbon and a certificate.',
      ],
    ),
    plot(
      [
        'The queen’s second parrot',
        'a song lesson in three lines',
        'The courier teaches ordinary parrots a few fine phrases and sells each as the queen’s own bird. There are now several royal households in a single street.',
        'Fetch a pen. Put out the light. Send up supper. You have been giving lessons all day without knowing it. In the margin someone has drawn your feet.',
        'You give the first half of each command. From eleven windows comes the second half. For a few astonishing minutes the whole of Seething Lane gets supper in bed.',
        'The courier buys back the pupils and sets them free. The last one turns round on the sill. In a very good imitation of your voice it asks you to come too.',
      ],
      [
        'When Creed asks for a pen, a hand behind the arras writes down exactly how he said it. Above the words somebody has drawn a little beak.',
        'Outside the college a boy is putting a cloth over a cage. In a passable imitation of Hooke he asks for the light to be put out.',
        'Pepys calls for supper. Something in a covered basket answers him. The waiter, after a moment’s thought, sets down a second plate.',
      ],
      [
        'Among the copyist’s scraps is a bill for a bird lately in the queen’s service. The buyer has asked how it can prove where it lived.',
        'Kit’s book records eleven sales of the queen’s favourite parrot in a fortnight. The colours range from pale green to nearly all red.',
        'A note for Tom offers a fee for every new command overheard in a gentleman’s voice. Double for one the bird will say at table.',
      ],
    ),
  ],
}
