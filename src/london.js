// References point to the sources below, counting from zero.
const diary = 'https://www.gutenberg.org/cache/epub/4162/pg4162-images.html'
const early = 'https://www.gutenberg.org/cache/epub/4131/pg4131-images.html'
const wreck =
  'https://historicengland.org.uk/listing/heritage-gateway/results/record/0d636742-8028-4a8c-8b7c-e1f9aaf2d338/4ab4db8b-4b11-41fb-a8ac-5cb96868de6e'

export const london = {
  date: 'Wednesday, 15 February 1665',
  calendar:
    'London used the Julian calendar. The legal year began on 25 March, so an English clerk might write 1664. It was already 25 February 1665 in Lisbon.',
  headline: 'The two crowns',
  intro:
    'At noon Samuel Pepys hears of a shipwreck. That afternoon the East India Company orders a search for a crown said to be aboard. Pepys ends the evening at a tavern called the Crown. The coincidence is real. The conspiracy is ours.',
  sources: [
    {
      title: 'Samuel Pepys, diary, 15 February 1664/65',
      url: diary + '#:~:text=At%20noon%20with%20Creed%20to%20dinner%20to%20Trinity-house',
    },
    {
      title: 'H. B. Wheatley, Samuel Pepys and the World He Lived In, pp. 144–45',
      url: 'https://www.gutenberg.org/files/51757/51757-h/51757-h.htm#:~:text=with%20an%20entrance%20in%20each',
    },
    { title: 'Pepys, diary, 15 January 1660/61', url: early + '#:~:text=a%20brave%20new%20merchantman' },
    {
      title: 'Trinity House, history of the Ratcliff premises, p. 12',
      url: 'https://www.trinityhouse.co.uk/asset/1320/download?1457366021=#page=12',
    },
    { title: 'Historic England, Royal Oak 880089, dates and wreck records', url: wreck },
    {
      title: 'Bodleian, MS Rawlinson A 195a, f. 180r–v, transcript via Historic England',
      url: wreck + '#:~:text=Transcript%20of%20manuscript',
    },
    {
      title: 'East India Company, Court Book XXIV, pp. 929–31, extracts via Historic England',
      url: wreck + '#:~:text=Information%20having%20been%20received',
    },
    {
      title: 'British Library, letter to Charles Aston, IOR/E/3/86, f. 235',
      url: 'https://searcharchives.bl.uk/catalog/041-001030195',
    },
    {
      title: 'E. B. Sainsbury, Calendar of Court Minutes, VII, pp. 126–27, via Historic England',
      url: wreck + '#:~:text=The%20Company%20to%20Charles%20Aston',
    },
    {
      title: 'British Library, East India Company headquarters on Leadenhall Street',
      url: 'https://www.bl.uk/stories/blogs/posts/east-india-company-headquarters-on-leadenhall-street',
    },
    {
      title: 'Lincoln Record Society, The Privy Purse Accounts of Catherine of Braganza',
      url: 'https://lincoln-record-society.org.uk/wp-content/uploads/2024/10/LRS-News-Review-22-WEB.pdf#page=5',
    },
    {
      title: 'Royal Society, Samuel Pepys, fellowship record NA8433',
      url: 'https://catalogues.royalsociety.org/CalmView/Record.aspx?id=NA8433&src=CalmView.Persons',
    },
    {
      title: 'Margaret Willes, Gresham’s Bequest to Samuel Pepys and John Evelyn, pp. 1–3',
      url: 'https://www.gresham.ac.uk/sites/default/files/2019-03-11_MargaretWilles_GreshamsBequest_Pepys_Evelyn-T.pdf#page=3',
    },
    { title: 'Pepys, diary, 21 January 1664/65', url: diary + '#:~:text=Microscopicall%20Observations' },
    { title: 'Pepys, diary, 1 March 1664/65', url: diary + '#:~:text=pay%20my%20admission%20money' },
    {
      title: 'Royal Society, John Evelyn’s Panificium, CLP/3i/19, seven manuscript pages',
      url: 'https://catalogues.royalsociety.org/CalmView/Record.aspx?id=CLP%2F3i%2F19&src=CalmView.Catalog',
    },
    {
      title: 'Mr. Pepys’ Small Change, Thomas Blagrave’s brass halfpenny',
      url: 'https://c17thlondontokens.com/2013/10/12/thomas-blagrave-at-the-crown-tavern-in-threadneedle-street/',
    },
    {
      title: 'Pepys, diary, 10 April 1661',
      url: early + '#:~:text=did%20offer%20my%20Lady%20Batten%20a%20parrot',
    },
    {
      title: 'Folger Shakespeare Library, the bridge in Wenceslaus Hollar’s Long View of London, 1647',
      url: 'https://folgerpedia.folger.edu/Old_London_Bridge_in_Hollar%27s_Long_View_of_London',
    },
    {
      title: 'English Heritage, Old London Bridge',
      url: 'https://www.english-heritage.org.uk/visit/places/kenwood/history-stories-kenwood/old-london-bridge/',
    },
  ],
  entries: [
    {
      title: 'Two doors to the Navy',
      place: 'Seething Lane',
      body: 'Samuel Pepys had a short journey to work. His home formed part of the Navy Office, which had entrances on two streets, Seething Lane and Crutched Friars. Pepys lived on the Seething Lane side. In the printed diary he gets through his entire morning at the office in ten words.',
      refs: [0, 1],
    },
    {
      title: 'The ship he saw before she sailed',
      place: 'Trinity House',
      body: 'Pepys took his midday meal with John Creed in Water Lane. The table talk was of the Royal Oak, wrecked off the Isles of Scilly on her way home from Bantam. Four years earlier, at Blackwall, Pepys had admired a new merchant ship still waiting to be launched. People there told him she would be called the Royal Oak.',
      refs: [0, 2, 3, 4],
    },
    {
      title: 'Pepper on the beach',
      place: 'Trinity House',
      body: 'Pepys wanted the wreck story in writing. A report in the Bodleian may be the one he sought. The ship broke up in a quarter of an hour. Men rode pieces of her from a low rock to a higher one. Pepper and wreckage washed ashore and alerted the islanders. By the time help came, the survivors reckoned they had spent 52 hours on the rocks.',
      refs: [0, 5],
    },
    {
      title: 'Leave the names blank',
      place: 'Leadenhall Street',
      body: 'A week before Pepys heard the story, the East India Company had reports of recovered pepper, calicoes and silks. Its directors wanted an Admiralty commission of inquiry with spaces for the commissioners’ names. They would choose the men later. Today the directors asked their committee to get Charles Aston his orders this very afternoon.',
      refs: [6, 9],
    },
    {
      title: 'A gift for the queen',
      place: 'East India House',
      body: 'Aston’s orders survive in a letter book. Go straight to Scilly. Look for the Company’s letters and books, the cargo and a crown. Someone had told the directors that the king of Bantam had sent it to the queen, Catherine of Braganza. The order proves they wanted him to look. It leaves open whether the crown ever went aboard.',
      refs: [7, 8, 10],
    },
    {
      title: 'The price of a favour',
      place: 'East India House',
      body: 'Aston had £100 in credit at Falmouth. He should try to strike a bargain with the salvagers before using his commission because paying the commissioners would cost money. If the deputy governor helped, Aston could give him £5, £10 or £20, depending on how useful he proved. A month later the Company voted Aston himself £20.',
      refs: [7, 8, 4],
    },
    {
      title: 'A hand and a signature',
      place: 'Gresham College',
      body: 'Creed went with Pepys to the college in Bishopsgate. Thomas Povey had proposed Pepys for the Royal Society the week before. Today the vote went through unanimously. Pepys signed a book. Lord Brouncker, the president, took him by the hand and spoke a few words. Pepys waited until 1 March to pay his forty shillings.',
      refs: [0, 11, 12, 14],
    },
    {
      title: 'How to put out a fire',
      place: 'Gresham College',
      body: 'Fire died in a closed space. With the air pumped out it died faster. Robert Hooke demonstrated the effect. Pepys was delighted to see Robert Boyle there, and still more delighted with Hooke, “who is the most, and promises the least, of any man in the world that ever I saw.” In January, Hooke’s book of microscopic observations had kept Pepys up until two.',
      refs: [0, 12, 13],
    },
    {
      title: 'The pumpkin bread puzzle',
      place: 'Gresham College',
      body: 'The Royal Society dates John Evelyn’s seven pages on French bread to this very Wednesday. Among the varieties he described were pumpkin bread and pain d’Esprit. But the catalogue records a second date. The Society heard the paper on 1 March. Turn to that day in the diary and there is Pepys, listening to a talk about bread.',
      refs: [15, 14],
    },
    {
      title: 'A crown worth half a penny',
      place: 'Royal Exchange',
      body: 'Behind the Exchange, an alley off Threadneedle Street led to the Crown Tavern. Its keeper Thomas Blagrave issued a brass token just over two centimetres across. A crown sits inside a ring of twisted wire on one face. The reverse reads “HIS / HALFE / PENY”. The token bears no date, so we cannot put it in the till this evening.',
      refs: [0, 16],
    },
    {
      title: 'Ten at night',
      place: 'Crown Tavern',
      body: 'Lord Brouncker and much of the company went on to a club supper. Pepys names Dr Whistler and Dr Goddard among the guests. He enjoyed the conversation until ten and recorded almost none of it. The entire entry for the day says nothing about the search for a crown. We have no evidence that Pepys knew of it.',
      refs: [0, 8],
    },
    {
      title: 'A bird who knew Mingo',
      place: 'Sir William Batten’s house',
      body: 'After supper Pepys heard at Batten’s that Sir Thomas Harvy intended to turn Mr Turner out of his house and move in. Another Batten household story comes from April 1661. Lady Batten accepted a parrot that sang, talked and recognized Mingo on sight after living under the same roof. Catherine of Braganza’s accounts mention a parrot too. Our bird’s exploits are invented.',
      refs: [0, 17, 10],
    },
    {
      title: 'A street above the Thames',
      place: 'London Bridge',
      body: 'Look up at the end of the race. There is a gap in the row of houses. A fire in 1633 cleared much of the north end of the bridge. In Hollar’s 1647 panorama you can pick out the fence there, then a carriage outside Nonesuch House farther along. The gap will help check the spread of the Great Fire next year. The bridge had nineteen stone arches. We made one unusually wide for the finch.',
      refs: [18, 19],
    },
  ],
}
