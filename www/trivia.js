// SPDX-License-Identifier: AGPL-3.0-or-later
// Dazzling Sleuth: the questions of Detective Trivia. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// One line for each: question|right answer|three wrong answers|a fact to hear afterward.
// Three parts: easy, a little harder, medium. Add new lines at the end of a part.
"use strict";
var TRIVIA = [`
What does a detective search for at the scene of a crime?|Clues|Recipes|Tickets|Coins|A clue is anything that helps to show what happened.
What do we call a person who may have done the crime?|A suspect|A witness|A judge|A guard|A suspect is not guilty until there is proof.
What do we call a person who saw what happened?|A witness|A suspect|A lawyer|A butler|Witnesses tell the police what they saw or heard.
Which tool makes small things look bigger?|A magnifying glass|A compass|A mirror|A ruler|Its curved lens bends the light.
Which famous detective lives at 221B Baker Street?|Sherlock Holmes|Hercule Poirot|Miss Marple|Father Brown|Today there is a Sherlock Holmes museum on Baker Street in London.
What is the name of Sherlock Holmes's best friend?|Doctor Watson|Doctor Brown|Captain Hastings|Inspector Morse|Doctor Watson tells most of the stories.
What do your fingers leave behind when you touch a glass?|Fingerprints|Footprints|Paint|Dust|Sweat and oil from the skin leave the pattern.
What do your shoes leave behind in the mud?|Footprints|Fingerprints|Buttons|Shadows|A footprint can show the size and the pattern of the shoe.
Which animal often helps the police to follow a scent?|A dog|A cat|A rabbit|A parrot|A bloodhound can follow a scent that is days old.
What does it mean to have an alibi?|You were somewhere else|You told a lie|You found a clue|You ran away|Alibi is a Latin word that means elsewhere.
What do we call writing that is hidden by a secret system?|A code|A poem|A diary|A receipt|People have used secret codes for thousands of years.
What is a detective story often called?|A whodunit|A lullaby|A fairy tale|A cookbook|The word comes from: Who done it?
What does a thief do?|Steals things|Builds houses|Fixes clocks|Grows roses|The act of stealing is called theft.
What do police officers put on a person's wrists?|Handcuffs|Gloves|Bracelets|Bandages|Most handcuffs have a lock and a small key.
Who decides in a court what the law says?|The judge|The baker|The witness|The reporter|In many courts, a jury decides whether a person is guilty.
Which cartoon dog solves mysteries with his friends?|Scooby-Doo|Snoopy|Pluto|Goofy|Scooby-Doo first came on television in 1969.
What is the van in Scooby-Doo called?|The Mystery Machine|The Clue Cruiser|The Ghost Wagon|The Magic Bus|Shaggy, Fred, Daphne and Velma ride in it with Scooby.
What do we call a clue that leads you the wrong way?|A red herring|A blue whale|A gold fish|A black cat|A herring is a fish, and it turns red when it is smoked.
What is a secret name that a spy uses?|A code name|A nickname tag|A last name|A pen pal|A code name hides who the spy really is.
What do we call it when a person tells the police: I did it?|A confession|An invitation|A riddle|A promise|A good detective still checks that a confession is true.
What does a detective write clues in?|A notebook|A cookbook|A phone book|A songbook|Good notes help you to see what does not fit.
What is a mystery?|Something nobody can explain yet|A kind of soup|A long holiday|A loud noise|Solving one means finding the explanation.
What do you need to open a lock?|The right key|A loud voice|A warm coat|A strong rope|Some locks use a number instead of a key.
What do we call a very strong box for money and jewels?|A safe|A drawer|A basket|A bucket|Many safes open with a secret number.
Which Holmes story is about a huge, frightening dog?|The Hound of the Baskervilles|The Cat in the Hat|The Call of the Wild|The Jungle Book|It takes place on a foggy moor in England.
What is a person who secretly gathers information for a country?|A spy|A chef|A pilot|A farmer|Another word for a spy is a secret agent.
Which girl detective has a friend called Bess and a friend called George?|Nancy Drew|Alice|Heidi|Pippi Longstocking|The first Nancy Drew book came out in 1930.
What are the first names of the Hardy Boys?|Frank and Joe|Tom and Jerry|Jack and Bill|Sam and Max|Their father, Fenton Hardy, is a detective too.
What does a detective use a flashlight for?|To see in the dark|To make tea|To open a lock|To call for help by phone|Light from the side also makes prints easier to see.
What is something that proves who did it?|Evidence|Weather|Music|Breakfast|Evidence can be a thing, a paper, or what a witness says.
What is a disguise?|Clothes that hide who you are|A kind of lock|A secret room|A police car|Sherlock Holmes often wore a disguise.
Which creature is a famous monster of a lake in Scotland?|The Loch Ness Monster|Bigfoot|The Minotaur|The Phoenix|Nobody has ever proved that it is real.
What letters does a person in danger send in Morse code?|S O S|A B C|X Y Z|T N T|It is three short, three long, and three short signals.
What does a jury do?|Decides if a person is guilty|Drives the police car|Writes the laws|Sells newspapers|In many countries, a jury has twelve people.
`, `
Who wrote the Sherlock Holmes stories?|Arthur Conan Doyle|Agatha Christie|Charles Dickens|Mark Twain|He was a doctor before he became a famous writer.
Which writer created Hercule Poirot and Miss Marple?|Agatha Christie|Jane Austen|Beatrix Potter|Louisa May Alcott|Her books have sold more than two billion copies.
Which country does Hercule Poirot come from?|Belgium|France|Spain|Italy|He is often annoyed when people think that he is French.
What does Hercule Poirot call his brain?|His little gray cells|His golden wheels|His box of tricks|His magic lantern|He solves his cases by sitting down and thinking.
What is Hercule Poirot very proud of?|His mustache|His hat collection|His horse|His singing|He keeps it perfectly neat.
Which instrument does Sherlock Holmes play?|The violin|The piano|The trumpet|The drum|He plays it when he needs to think.
Who is the great enemy of Sherlock Holmes?|Professor Moriarty|Captain Hook|Long John Silver|Count Dracula|Holmes calls him the Napoleon of crime.
What is the name of Sherlock Holmes's older brother?|Mycroft|Watson|Sebastian|Edgar|Holmes says that Mycroft is even cleverer than he is.
Who is the landlady of Sherlock Holmes?|Mrs. Hudson|Mrs. Marple|Mrs. Danvers|Mrs. Doubtfire|She puts up with his strange visitors and experiments.
What was Doctor Watson before he met Holmes?|An army doctor|A sailor|A teacher|A bank clerk|He had been hurt in a war and had come back to London.
On which famous train does Poirot solve a murder?|The Orient Express|The Flying Scotsman|The Polar Express|The Night Mail|The train is stuck in the snow when it happens.
What hobby is Miss Marple known for?|Knitting|Sailing|Painting|Skiing|People talk freely in front of her, and she listens.
Which television detective wears an old raincoat and says: Just one more thing?|Columbo|Kojak|Magnum|Monk|He was played by Peter Falk.
In Murder, She Wrote, what is Jessica Fletcher's job?|She writes mysteries|She is a nurse|She is a judge|She runs a bakery|She lives in the small town of Cabot Cove, in Maine.
What is Scotland Yard?|The London police headquarters|A park in Edinburgh|A Scottish castle|A kind of cloth|It is named after the street behind its first building.
What do the letters F B I stand for?|Federal Bureau of Investigation|First Bank of Iowa|Foreign Border Inspectors|Federal Board of Industry|It was started in 1908.
Do identical twins have the same fingerprints?|No, they are different|Yes, always|Only the thumbs|Only when they are babies|Fingerprints form before birth, and no two are known to be the same.
What can lemon juice be used for in spy games?|Invisible ink|Glue|Paint|Soap for footprints|The writing turns brown when the paper is gently warmed.
What did Julius Caesar do to hide his messages?|He moved every letter by three|He wrote in milk|He drew pictures|He used only numbers|This is still called the Caesar cipher.
What does a lie detector measure?|Heartbeat and breathing|Eye color|Height|The loudness of the voice only|Many courts do not trust the results.
What does forensic science do?|It uses science to solve crimes|It studies the stars|It predicts the weather|It teaches languages|Forensic workers study things like prints, cloth and handwriting.
What was stolen from a museum in Paris in 1911?|The Mona Lisa|The Eiffel Tower lamp|The Rosetta Stone|The Crown Jewels|It came back to the museum after about two years.
Where are the British Crown Jewels kept?|The Tower of London|Windsor Zoo|Big Ben|The British Library|They are guarded day and night.
Which bird is a famous guard at the Tower of London?|The raven|The peacock|The owl|The swan|An old story says that the kingdom will fall if the ravens ever leave.
In which country is Stonehenge?|England|Egypt|Greece|Peru|Nobody knows for certain why it was built.
Which pilot vanished over the Pacific Ocean in 1937?|Amelia Earhart|Charles Lindbergh|Bessie Coleman|Wilbur Wright|She was trying to fly around the world.
Whose tomb did Howard Carter find in Egypt in 1922?|King Tutankhamun|Queen Cleopatra|King Midas|Alexander the Great|It was filled with treasure, and almost untouched.
What does the word incognito mean?|Hiding who you are|Very hungry|Out of money|Under arrest|Kings and film stars sometimes travel incognito.
What is a private eye?|A detective you can hire|A spy camera|A glass eye|A night guard|The Pinkerton agency had an open eye as its sign.
What is a motive?|The reason for a crime|The place of a crime|A getaway car|A list of names|A detective asks who had a motive, and who had the chance.
What does a handwriting expert compare?|How letters are written|How fast people read|The price of pens|The weight of paper|Small habits in writing are hard to hide.
What does it mean to frame somebody?|To make them look guilty|To take their picture|To give them a prize|To set them free|In stories, the thief may leave false clues to do this.
What is an accomplice?|A person who helps with a crime|A judge's helper|A lost letter|A police badge|An accomplice can be guilty too.
How many dots does one braille letter cell have?|Six|Four|Eight|Ten|Louis Braille got the idea from a code for soldiers to read at night.
`, `
In which book does Sherlock Holmes first appear?|A Study in Scarlet|The Sign of Four|The Valley of Fear|The Moonstone|It came out in 1887.
At which waterfall do Holmes and Moriarty fight?|The Reichenbach Falls|Niagara Falls|Victoria Falls|Angel Falls|The falls are in Switzerland, and there is a small museum nearby.
Which Scotland Yard inspector often asks Holmes for help?|Lestrade|Japp|Morse|Clouseau|Holmes solves the case, and the inspector often gets the praise.
Which writer made the detective Dupin, long before Sherlock Holmes?|Edgar Allan Poe|Victor Hugo|Jules Verne|Oscar Wilde|The Murders in the Rue Morgue came out in 1841.
Which detective in stories is a Catholic priest?|Father Brown|Lord Peter Wimsey|Sam Spade|Nero Wolfe|He was created by the writer G. K. Chesterton.
In which village does Miss Marple live?|St. Mary Mead|Cabot Cove|River Heights|Baker Street|For a small village, it has a surprising number of crimes.
In which town does Nancy Drew live?|River Heights|Bayport|Sunnydale|Mayberry|The Hardy Boys live in Bayport.
What is stolen in the novel The Moonstone?|A yellow diamond|A silver watch|A painting|A race horse|Wilkie Collins wrote it in 1868.
Which play about a murder has run in London since 1952?|The Mousetrap|Cats|Hamlet|Peter Pan|The audience is asked to keep the ending a secret.
For how many days did Agatha Christie herself disappear in 1926?|Eleven|Two|Forty|One hundred|She was found safe in a hotel, and never explained it.
Who was the first woman detective of the Pinkerton agency?|Kate Warne|Annie Oakley|Nellie Bly|Clara Barton|She was hired in 1856, and helped to protect Abraham Lincoln.
What was the motto of the Pinkerton agency?|We never sleep|Always be ready|Truth above all|Follow the money|It stood beside a picture of an open eye.
Which real thief took the Mona Lisa in 1911?|A man who had worked at the museum|A famous painter|A French king|A circus acrobat|Vincenzo Peruggia said that he wanted to bring it home to Italy.
Which machine did Germany use for secret messages in the Second World War?|The Enigma|The Colossus|The Telegraph|The Abacus|Code breakers at Bletchley Park in England learned to read it.
What is the usual name for the study of secret codes?|Cryptography|Geography|Photography|Calligraphy|It comes from Greek words for hidden and writing.
What helped scholars to read Egyptian hieroglyphs?|The Rosetta Stone|The Dead Sea Scrolls|A treasure map|The Bayeux Tapestry|The same text was carved on it in three kinds of writing.
Which ship was found sailing with nobody on board in 1872?|The Mary Celeste|The Titanic|The Mayflower|The Cutty Sark|What happened to the people is still a mystery.
Which word was carved on a post at the lost colony of Roanoke?|Croatoan|Farewell|Treasure|Virginia|It was the name of a nearby island and its people.
In which country are the giant Nazca lines?|Peru|Mexico|Egypt|India|They show animals so large that you see them best from the air.
What is strange about the Voynich manuscript?|Nobody can read it|It is made of gold|It has no pages|It glows at night|It is about six hundred years old and full of odd plants.
Which animal has fingerprints that look very much like ours?|The koala|The penguin|The horse|The frog|Even experts have to look closely.
What are the three main fingerprint patterns?|Loops, whorls and arches|Dots, dashes and lines|Stars, squares and rings|Waves, spots and stripes|Loops are the most common.
What does the chemical luminol do when it meets traces of blood?|It glows blue|It turns to ice|It smells of roses|It makes a loud pop|It can work even after the place has been cleaned.
What shape is DNA said to have?|A double helix|A perfect circle|A square|A pyramid|It looks like a twisted ladder.
Which country first convicted a murderer with a fingerprint, in 1892?|Argentina|England|Japan|Canada|A police officer called Juan Vucetich had started a collection of prints.
What does a toxicologist study?|Poisons|Footprints|Locks|Old coins|Agatha Christie learned about poisons when she worked in a hospital pharmacy.
What does ballistics study?|Bullets and how they fly|Ballet dancing|Balloons|Ball games|Marks on a bullet can show which gun fired it.
What does it mean to be caught red-handed?|Caught while doing it|Caught wearing gloves|Caught in the snow|Caught by mistake|The saying is hundreds of years old and comes from Scotland.
Which ancient writer first told the story of Atlantis?|Plato|Homer|Aesop|Caesar|Most experts think that he made it up.
Which phrase does Holmes never say in the original stories?|Elementary, my dear Watson|The game is afoot|You know my methods|Come at once|He does say elementary, and my dear Watson, but not together.
What is an anagram?|A word made from mixed-up letters|A secret handshake|A kind of telegram|A family tree|For example, the letters of listen also make silent.
What is a palindrome?|A word that reads the same both ways|A hidden door|A false name|A race track|Level and noon are two of them.
What is a cold case?|An old crime not yet solved|A crime in winter|A case of ice cream|A stolen refrigerator|New science sometimes solves them many years later.
`].map(function (part) {
  return part.trim().split("\n").map(function (l) { var p = l.split("|"); return { ask: p[0], right: p[1], wrong: p.slice(2, 5), why: p[5] }; });
});
