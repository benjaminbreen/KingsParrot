const simoes =
  'https://upload.wikimedia.org/wikipedia/commons/4/47/Inven%C3%A7%C3%A3o_dos_aer%C3%B3statos_reivindicada.pdf#page='
const taunay = 'https://digital.bbm.usp.br/bitstream/bbm/6961/1/45000009127_Output.o.pdf#page='

export const lisbon = {
  date: 'Thursday, 8 August 1709',
  calendar:
    'Lisbon used the Gregorian calendar. In London it was still 28 July. Our date for the flight comes from a marginal note in Évora.',
  headline: 'The flying priest',
  intro:
    'A priest from Brazil has promised the king a way to travel two hundred leagues a day. At the palace, a small globe of paper lifts into the air. The flight comes from a chronicle. We invented the theft and the overheard conversations.',
  sources: [
    {
      title: 'Francisco Leitão Ferreira, Évora manuscript, marginal note reproduced in Taunay (1938)',
      url: taunay + '128',
    },
    { title: 'Coimbra MS 677, copyist’s note in Simões (1868), p. 20', url: simoes + '26' },
    {
      title: 'Cambridge Dictionary, Portuguese papagaio',
      url: 'https://dictionary.cambridge.org/dictionary/portuguese-english/papagaio',
    },
    {
      title: 'Luís Tirapicos, Bartolomeu Lourenço de Gusmão, CIUHCT',
      url: 'https://dicionario.ciuhct.org/cientistas/xix/gusmao-bartolomeu-lourenco-de/',
    },
    {
      title: 'Lisbon Municipal Archive, João V',
      url: 'https://arquivomunicipal3.cm-lisboa.pt/x-arqweb/Result.aspx?id=34944&type=Autoridade',
    },
    {
      title: 'Soares da Silva, Conti and Salvador Ferreira in Henriques-Mateus, Mais Alto, pp. 29–31',
      url: 'https://www.museudoar.pt/conteudos/100anos.pdf#page=29',
    },
    {
      title: 'Elisabeth Christine to her mother, 2 July 1709, excerpt in Simões, p. 27',
      url: simoes + '33',
    },
    {
      title:
        'Royal grant, 19 April 1709, João V, Chancelaria, book 31, fol. 202v onwards, in Simões, pp. 22–24',
      url: simoes + '28',
    },
    { title: 'Lisbon accounts compared by Affonso de Taunay, pp. 113–115', url: taunay + '149' },
    {
      title: 'The flying ship, London Museum, A9142, 1780–90',
      url: 'https://www.londonmuseum.org.uk/collections/v/object-96302/the-flying-ship/',
    },
    {
      title: 'M. P. Dias Pacheco, Ribeira Palace (2020), pp. 306–308 and figs. 3–4',
      url: 'https://research.unl.pt/ws/portalfiles/portal/27857111/document_4_.pdf#page=6',
    },
    {
      title: 'Nachricht von dem fliegenden Schiffe (1709), Gimbel Collection, pp. 43–44',
      url: 'https://www.usafalibrary.com/gimbel_media/pdfs/Books%20One.pdf#page=43',
    },
    {
      title: 'Visoni and Canalle, reconstruction of the trials and later painting, fig. 6',
      url: 'https://www.sbfisica.org.br/rbef/pdf/313604.pdf#page=8',
    },
    {
      title: 'Museu Nacional dos Coches, Coche de D. Maria Ana de Áustria',
      url: 'https://www.mncoches.gov.pt/colecao/coche-de-d-maria-ana-de-austria',
    },
    {
      title: 'A Casa Senhorial, earlier view of the Paço da Ribeira in an illuminated manuscript',
      url: 'https://acasasenhorial.org/acs/index.php/pt/fontes-documentais/desenhos-pinturas/224-paco-real-da-ribeira-pormenor-e-vista-de-lisboa',
    },
  ],
  entries: [
    {
      title: 'A date in the margin',
      place: 'Casa da Índia',
      body: 'Look beside Francisco Leitão Ferreira’s April entry on the flying machine. In the margin he dates the trial to 8 August. The inventor lit the fire himself. In front of João V and a crowd of nobles the globe rose gently to the level of the ambassadors’ hall and descended just as gently. Other accounts of the August trials give different dates or none at all.',
      refs: [0, 8],
    },
    {
      title: 'The other papagaio',
      place: 'A copy of the petition',
      body: 'A copyist reported a purchase of twenty-four arrobas of wire, thick and thin, and plenty of paper. Expect one of those things “chamados papagaios”, the writer added. A papagaio can be a paper kite. It can also be a parrot. The same note passes on a rumour about the first flight. The machine would go and fetch a vast cargo of wheat.',
      refs: [1, 2],
    },
    {
      title: 'The king gets out of bed',
      place: 'Paço da Ribeira',
      body: 'João V was nineteen. José Soares da Silva reports that the king had been so short of breath that someone hurried to give him the sacraments at night. To show how much better he was, the chronicler lists the entertainments João had managed to attend. Several comedies at the palace. And the flying priest.',
      refs: [4, 5],
    },
    {
      title: 'The queen’s invitation',
      place: 'A letter from Barcelona',
      body: 'Queen Maria Ana of Austria had already invited Elisabeth Christine of Brunswick to visit when the flying ship was ready. On 2 July the princess wrote to her mother in French. She imagined flying home for one day every week. She doubted very much that the man in Lisbon could do it. The letter survives here as an excerpt printed in 1868.',
      refs: [4, 6],
    },
    {
      title: 'The keys he turned down',
      place: 'Alcântara',
      body: 'According to Soares da Silva, the king offered the inventor the keys to the Duke of Aveiro’s estate. The priest preferred a royal property at Alcântara. Salvador António Ferreira puts the start of work there on 6 May. He calls him Bartolomeu Lourenço. The young priest from Santos adopted the name Gusmão in 1718 in honour of a teacher in Bahia.',
      refs: [3, 5],
    },
    {
      title: 'Half to the informer',
      place: 'Royal chancery',
      body: 'The priest argued that criminals could fly straight out of the kingdom. His remedy was a monopoly. The royal grant of 19 April made use of his invention subject to permission from him or his heirs. Anyone who flew it without leave stood to lose everything. The inventor would get half the property and whoever reported the offence would get the rest.',
      refs: [7],
    },
    {
      title: 'Two men with sticks',
      place: 'Royal household',
      body: 'At an earlier trial a globe of thick paper rose out of a thin wooden half-shell. The wood stayed on the floor. The paper caught fire. As it neared the ceiling, two royal servants rushed in with sticks. Even the date of this scare is slippery. Taunay prints 5 August for Salvador Ferreira’s account. Henrique Henriques-Mateus reads 7 August.',
      refs: [5, 8],
    },
    {
      title: 'Four months for four hours',
      place: 'Casa do Forte',
      body: 'Soares da Silva gives the first test a room below the ambassadors’ hall and a lighted candle. He jokes that the paper flew very quickly indeed. It burned to nothing. More than four months’ work on something one could make in four hours, he reckoned. He concedes that another globe went up and came back down intact.',
      refs: [5],
    },
    {
      title: 'The dispatch to Rome',
      place: 'Papal nunciature',
      body: 'Cardinal Michelangelo Conti, the future Pope Innocent XIII, reported two trials before the king. Both machines burned. One never left the ground. The other rose about four metres. On 16 August he wrote that the priest was building a larger one to demonstrate its safety. Conti gives neither trial a date. His report cannot put him in the room on the eighth.',
      refs: [3, 5, 8],
    },
    {
      title: 'A lesson in magnetism',
      place: 'House of the Marquess of Fontes',
      body: 'The priest taught mathematics to the marquess’s teenage son, Joaquim Francisco. One theory has the two of them circulating a drawing of a magnetic flying boat to divert attention from the balloons. The motive is conjecture. The bird survived in print. In a much later engraving at the London Museum, a navigator peers through a telescope from between two globes.',
      refs: [3, 9],
    },
    {
      title: 'The room that moved',
      place: 'Ribeira das Naus',
      body: 'The palace stood over the Casa da Índia beside the shipyards. In one transcription of Leitão Ferreira’s note, the trial begins in the courtyard and a final sentence puts it indoors, in the audience chamber. Later artists seated the king, queen and cardinal together. The note names only the king among the spectators. The palace disappeared in the earthquake of 1755.',
      refs: [0, 10, 12],
    },
    {
      title: 'How to land in Vienna',
      place: 'A German pamphlet of 1709',
      body: 'A spoof gives the priest an arrival date in Vienna of 24 June, weeks before the Lisbon demonstrations. He leaves Lisbon at six in the morning, passes the moon and reaches Vienna with a flock of birds in attendance. A gust catches his canopy on the spire of St Stephen’s. Nobody helps him down. After a couple of hours he frees himself.',
      refs: [11],
    },
    {
      title: 'A coach that went by sea',
      place: 'Terreiro do Paço',
      body: 'In the palace square, look for a tiny gilded coach. Maria Ana’s brother, Emperor Joseph I, had one made for her marriage to João V. It reached Lisbon in a fleet of eleven ships. Even the spokes of the wheels suggest royal sceptres. Turn to the rear panel of the surviving coach and there is Minerva, being crowned. We put the coach here so you can see it from the water. Its whereabouts on 8 August are unknown to us.',
      refs: [13, 14, 10],
    },
  ],
}
