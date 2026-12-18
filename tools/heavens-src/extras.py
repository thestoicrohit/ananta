# Hand-written parts of data/heavens.json. Figures (orbits, places, peaks) come from the catalogues named in build.py.
# star: constellation.letter -> name, Hindi name
STARS = """CMa.a Sirius मृगव्याध|Car.a Canopus अगस्त्य|Cen.a Rigil_Kentaurus मित्र|Boo.a Arcturus स्वाती|Lyr.a Vega अभिजित्|Aur.a Capella ब्रह्महृदय|Ori.b Rigel राइजल
CMi.a Procyon प्रश्वा|Eri.a Achernar अख़रनार|Ori.a Betelgeuse आर्द्रा|Cen.b Hadar हदर|Aql.a Altair श्रवण|Cru.a Acrux एक्रक्स|Tau.a Aldebaran रोहिणी|Vir.a Spica चित्रा|Sco.a Antares ज्येष्ठा
Gem.b Pollux पुनर्वसु|PsA.a Fomalhaut फ़ोमलहॉट|Cyg.a Deneb डेनेब|Cru.b Mimosa मिमोसा|Leo.a Regulus मघा|CMa.e Adhara अधरा|Gem.a Castor कैस्टर|Cru.g Gacrux गैक्रक्स|Sco.l Shaula मूल|Ori.g Bellatrix बेलाट्रिक्स
Tau.b Elnath अग्नि|Car.b Miaplacidus मियाप्लासिडस|Ori.e Alnilam अलनिलम|Ori.z Alnitak अलनितक|Gru.a Alnair अलनायर|UMa.e Alioth अंगिरा|UMa.a Dubhe क्रतु|Per.a Mirfak मिर्फ़क|CMa.d Wezen वेज़ेन
Sgr.e Kaus_Australis कौस|Car.e Avior एवियर|UMa.h Alkaid मरीचि|Sco.q Sargas सरगस|Aur.b Menkalinan मेंकालिनन|TrA.a Atria एट्रिया|Gem.g Alhena अलहेना|Pav.a Peacock मयूर|UMi.a Polaris ध्रुव|CMa.b Mirzam मिर्ज़म
Hya.a Alphard अल्फ़र्द|Ari.a Hamal हमल|Cet.b Diphda डिफ़्डा|Sgr.s Nunki नुंकी|Cen.q Menkent मेंकेंट|Ori.k Saiph सैफ़|And.a Alpheratz अल्फ़ेरात्ज़|And.b Mirach मिराक|UMi.b Kochab कोकब|Oph.a Rasalhague रसालहेग
Per.b Algol अल्गोल|And.g1 Almach अलमाक|Leo.b Denebola उत्तरा_फाल्गुनी|Ori.d Mintaka मिंटाका|CrB.a Alphecca अल्फ़ेक्का|UMa.z Mizar वसिष्ठ|Cyg.g Sadr सद्र|Dra.g Eltanin एल्टानिन|Cas.a Schedar शेडर|Cas.b Caph काफ़
UMa.b Merak पुलह|UMa.g Phecda पुलस्त्य|UMa.d Megrez अत्रि|Boo.e Izar इज़ार|Peg.e Enif एनिफ़|Peg.b Scheat शीट|Peg.a Markab मरकब|Peg.g Algenib अलगेनिब|Cep.a Alderamin एल्डेरामिन|Leo.g1 Algieba अलगीबा|Leo.d Zosma पूर्वा_फाल्गुनी
Lib.b Zubeneschamali ज़ुबेन|Lib.a2 Zubenelgenubi विशाखा|Crv.g Gienah हस्त|Sco.d Dschubba अनुराधा|Tau.h Alcyone कृत्तिका|Ari.b Sheratan अश्विनी|Cyg.b1 Albireo अल्बिरियो|Dra.a Thuban थूबान|CVn.a2 Cor_Caroli कोर_कैरोली|Cet.o Mira मीरा|Cet.a Menkar मेंकर
Aqr.b Sadalsuud सदलसूद|Aqr.a Sadalmelik सदलमेलिक|Cap.d Deneb_Algedi डेनेब_अल्गेदी|Del.b Rotanev धनिष्ठा|Phe.a Ankaa अंका|Col.a Phact फ़ैक्ट|Lep.a Arneb अर्नेब|Her.b Kornephoros कोर्नेफ़ोरोस|Psc.a Alrescha अलरेशा"""

# name | Hindi | stars joined | story | Hindi story
ASTERISMS = """dipper|The Big Dipper|सप्तर्षि का कटोरा|UMa.h UMa.z UMa.e UMa.d UMa.a UMa.b UMa.g UMa.d|Seven stars of the Great Bear, the Seven Sages of India. It is a pattern inside a constellation, not one of the 88.|महा ऋक्ष के सात तारे, भारत के सप्तर्षि। यह तारामंडल के भीतर की आकृति है, 88 में से एक नहीं।
summer-triangle|The Summer Triangle|ग्रीष्म त्रिकोण|Lyr.a Cyg.a Aql.a Lyr.a|Vega, Deneb and Altair: three bright stars from three constellations.|अभिजित्, डेनेब और श्रवण: तीन तारामंडलों के तीन चमकीले तारे।
winter-hexagon|The Winter Hexagon|शीत षट्कोण|Ori.b CMa.a CMi.a Gem.b Aur.a Tau.a Ori.b|Six of the brightest stars in a huge ring around Betelgeuse.|आर्द्रा के चारों ओर छह सबसे चमकीले तारों का विशाल घेरा।
great-square|The Great Square|विशाल वर्ग|Peg.a Peg.b And.a Peg.g Peg.a|The body of Pegasus. One of its corners now belongs to Andromeda.|महाश्व का शरीर। इसका एक कोना अब देवयानी का है।
belt|Orion's Belt|कालपुरुष की कमरपेटी|Ori.d Ori.e Ori.z|Three stars in a row, pointing to Sirius one way and Aldebaran the other.|एक सीध में तीन तारे: एक ओर मृगव्याध, दूसरी ओर रोहिणी की दिशा।
teapot|The Teapot|चायदानी|Sgr.d Sgr.e Sgr.z Sgr.t Sgr.s Sgr.f Sgr.l Sgr.d Sgr.g2 Sgr.e|The Archer's bright stars. The Milky Way rises from the spout like steam.|धनु के चमकीले तारे। टोंटी से भाप की तरह आकाशगंगा उठती है।
sickle|The Sickle|हँसिया|Leo.a Leo.h Leo.g1 Leo.z Leo.m Leo.e|The mane of the Lion, a question mark written backwards.|सिंह की अयाल, उलटा प्रश्नचिह्न।
northern-cross|The Northern Cross|उत्तरी क्रॉस|Cyg.a Cyg.g Cyg.h Cyg.b1;Cyg.d Cyg.g Cyg.e|The Swan seen as a cross along the Milky Way.|आकाशगंगा के साथ क्रॉस के रूप में दिखता हंस।
false-cross|The False Cross|छद्म त्रिशंकु|Car.e Vel.k;Car.i Vel.d|Larger and fainter than the true Southern Cross, and often mistaken for it.|असली त्रिशंकु से बड़ा और मंद; लोग अक्सर धोखा खाते हैं।"""

# catalogue number as in the JPL database | story | Hindi story
COMETS = """1P/Halley|The comet that comes back about every 76 years, recorded since 240 BCE. Last here in 1986; next in July 2061. Its dust gives two meteor showers a year.|लगभग हर 76 वर्ष में लौटने वाला धूमकेतु, जिसका उल्लेख 240 ई.पू. से मिलता है। पिछली बार 1986, अगली बार जुलाई 2061। इसकी धूल से वर्ष में दो उल्का-वर्षाएँ होती हैं।
2P/Encke|It goes round the Sun in only 3.3 years. Its trail of dust feeds the Taurid meteors.|यह केवल 3.3 वर्ष में सूर्य का चक्कर लगाता है। इसकी धूल से टॉरिड उल्काएँ बनती हैं।
3D/Biela|It split in two in 1846 and was last seen in 1852. D marks a comet that is lost. Meteors poured down on its path in 1872.|1846 में दो टुकड़े हुआ और 1852 के बाद नहीं दिखा। D का अर्थ है खोया हुआ धूमकेतु। 1872 में इसके पथ पर उल्काएँ बरसीं।
8P/Tuttle|Parent of the Ursids, the last meteor shower of each year.|वर्ष की अंतिम उल्का-वर्षा अर्सिड्स का जनक।
9P/Tempel|In 2005 NASA's Deep Impact struck it on purpose, to see what lies beneath the crust.|2005 में नासा के डीप इम्पैक्ट यान ने इसकी सतह के नीचे देखने के लिए इससे जानबूझकर टक्कर की।
12P/Pons-Brooks|A 71-year comet with sudden outbursts. It was last near the Sun in April 2024.|71 वर्ष का धूमकेतु, जो अचानक चमक उठता है। अप्रैल 2024 में सूर्य के पास था।
17P/Holmes|In October 2007 it brightened about half a million times in two days.|अक्टूबर 2007 में यह दो दिन में लगभग पाँच लाख गुना चमक उठा।
19P/Borrelly|Deep Space 1 photographed its dark, bowling-pin nucleus in 2001.|2001 में डीप स्पेस 1 ने इसके काले नाभिक का चित्र लिया।
21P/Giacobini-Zinner|Parent of the Draconids, and the first comet met by a spacecraft, in 1985.|ड्रेकोनिड्स का जनक, और वह पहला धूमकेतु जिससे 1985 में कोई यान मिला।
29P/Schwassmann-Wachmann 1|A restless body beyond Jupiter that flares up several times a year.|बृहस्पति से परे एक अशांत पिंड, जो वर्ष में कई बार भड़कता है।
55P/Tempel-Tuttle|Parent of the Leonids. It returns every 33 years, and has brought storms of thousands of meteors an hour.|लियोनिड्स का जनक। हर 33 वर्ष में लौटता है और कभी-कभी प्रति घंटे हज़ारों उल्काओं का तूफ़ान लाता है।
67P/Churyumov-Gerasimenko|Rosetta flew beside it for two years, and in 2014 Philae made the first landing on a comet.|रोज़ेटा यान दो वर्ष इसके साथ चला, और 2014 में फ़ाइली किसी धूमकेतु पर उतरने वाला पहला यान बना।
73P/Schwassmann-Wachmann 3|It began to break apart in 1995 and now travels as many pieces.|1995 में टूटने लगा और अब कई टुकड़ों में चलता है।
81P/Wild|The Stardust craft brought grains of it back to Earth in 2006.|स्टारडस्ट यान 2006 में इसके कण पृथ्वी पर लाया।
103P/Hartley|A small peanut-shaped comet, seen from close by in 2010.|मूँगफली जैसा छोटा धूमकेतु, जिसे 2010 में पास से देखा गया।
109P/Swift-Tuttle|A great nucleus some 26 km across, parent of the Perseids. Last here in 1992; next in 2126.|लगभग 26 किमी चौड़ा नाभिक, पर्सीड्स का जनक। पिछली बार 1992, अगली बार 2126।
169P/NEAT|Parent of the slow, bright Alpha Capricornid meteors.|धीमी, चमकीली अल्फ़ा कैप्रिकॉर्निड उल्काओं का जनक।
C/1995 O1 (Hale-Bopp)|The great comet of 1997. People saw it without a telescope for eighteen months.|1997 का महान धूमकेतु, जो अठारह महीने तक बिना दूरबीन दिखता रहा।
C/1996 B2 (Hyakutake)|In March 1996 it passed at a tenth of the Sun's distance, with a tail across half the sky.|मार्च 1996 में सूर्य-दूरी के दसवें भाग से गुज़रा; पूँछ आधे आकाश तक फैली थी।
C/2020 F3 (NEOWISE)|The comet of July 2020, easy to see in northern evenings. It returns after several thousand years.|जुलाई 2020 का धूमकेतु, जो उत्तरी संध्याओं में आसानी से दिखा। कई हज़ार वर्ष बाद लौटेगा।
C/2023 A3 (Tsuchinshan-ATLAS)|The bright comet of October 2024, seen low in the west after sunset.|अक्टूबर 2024 का चमकीला धूमकेतु, जो सूर्यास्त के बाद पश्चिम में दिखा।
C/2024 G3 (ATLAS)|In January 2025 it skimmed the Sun and shone above the southern horizon.|जनवरी 2025 में सूर्य के बहुत पास से गुज़रा और दक्षिणी क्षितिज पर चमका।
C/2025 A6 (Lemmon)|The comet of October and November 2025.|अक्टूबर और नवंबर 2025 का धूमकेतु।
C/2006 P1 (McNaught)|In January 2007 it could be seen in daylight, then spread a huge fan of dust over the south.|जनवरी 2007 में दिन में भी दिखा, फिर दक्षिण में धूल का विशाल पंखा फैलाया।
C/2011 W3 (Lovejoy)|It dived through the Sun's corona in December 2011 and came out again.|दिसंबर 2011 में सूर्य के प्रभामंडल में गोता लगाकर बाहर निकल आया।
C/1975 V1-A (West)|The splendid comet of March 1976, which broke into four.|मार्च 1976 का भव्य धूमकेतु, जो चार भागों में टूटा।
C/1969 Y1 (Bennett)|A bright comet of the spring of 1970.|1970 के वसंत का चमकीला धूमकेतु।
C/1858 L1 (Donati)|With its curved tail, many thought it the loveliest of all. It was the first comet photographed.|मुड़ी पूँछ वाला, बहुतों के लिए सबसे सुंदर। यह वह पहला धूमकेतु था जिसका चित्र खींचा गया।
C/1680 V1|The first comet found with a telescope. Newton used it to show that comets obey gravity.|दूरबीन से खोजा गया पहला धूमकेतु। न्यूटन ने इससे दिखाया कि धूमकेतु गुरुत्व के नियम मानते हैं।
C/1861 G1 (Thatcher)|Parent of the Lyrids. It takes about four centuries to return.|लिरिड्स का जनक, जिसे लौटने में लगभग चार शताब्दियाँ लगती हैं।
C/2019 Q4 (Borisov)|2I: the first comet known to come from another star, found in 2019. It will not return.|2I: किसी दूसरे तारे से आया पहला ज्ञात धूमकेतु, 2019 में मिला। यह नहीं लौटेगा।
C/2025 N1 (ATLAS)|3I: the third visitor known from beyond our solar system, found in July 2025. It is already on its way out.|3I: सौरमंडल के बाहर से आया तीसरा ज्ञात अतिथि, जुलाई 2025 में मिला। अब बाहर जा रहा है।
3200 Phaethon (1983 TB)|Not a comet but a rocky asteroid, yet it is the parent of the Geminids, the richest shower of the year.|यह धूमकेतु नहीं, चट्टानी क्षुद्रग्रह है, फिर भी वर्ष की सबसे समृद्ध उल्का-वर्षा जेमिनिड्स का जनक है।
196256 (2003 EH1)|An asteroid that may be a burnt-out comet. The Quadrantids most likely come from it.|क्षुद्रग्रह, जो संभवतः बुझा हुआ धूमकेतु है। क्वाड्रेंटिड्स संभवतः इसी से आती हैं।"""

# id | name | Hindi | from | to | peak solar longitude | RA hours | Dec | km/s | best hourly rate | parent | story | Hindi story
SHOWERS = """quadrantids|Quadrantids|क्वाड्रेंटिड्स|12-28|01-12|283.15|15.3|49|41|120|196256 (2003 EH1)|A strong shower whose peak lasts only a few hours. It is named after a constellation no longer used, the Quadrant.|प्रबल वर्षा, जिसका चरम कुछ ही घंटे रहता है। इसका नाम अब अप्रचलित तारामंडल क्वाड्रंट पर है।
lyrids|Lyrids|लिरिड्स|04-14|04-30|32.32|18.1|34|49|18|C/1861 G1 (Thatcher)|Watched in China as long ago as 687 BCE.|चीन में 687 ई.पू. में भी देखी गई।
eta-aquariids|Eta Aquariids|ईटा एक्वेरिड्स|04-19|05-28|45.5|22.5|-1|66|50|1P/Halley|Swift dust of Halley's comet, best before dawn and from the south.|हैली धूमकेतु की तीव्र धूल, भोर से पहले और दक्षिण से सबसे अच्छी।
delta-aquariids|Southern Delta Aquariids|दक्षिणी डेल्टा एक्वेरिड्स|07-12|08-23|128|22.7|-16|41|25||Many faint meteors at the end of July. Its parent is not settled.|जुलाई के अंत में बहुत-सी मंद उल्काएँ। इसका जनक निश्चित नहीं।
capricornids|Alpha Capricornids|अल्फ़ा कैप्रिकॉर्निड्स|07-03|08-15|128|20.5|-10|23|5|169P/NEAT|Few, but slow and often bright as fireballs.|कम, पर धीमी और अक्सर अग्निगोले जैसी चमकीली।
perseids|Perseids|पर्सीड्स|07-17|08-24|140.0|3.2|58|59|100|109P/Swift-Tuttle|The favourite shower of the north, on warm August nights.|उत्तर की सबसे प्रिय वर्षा, अगस्त की रातों में।
draconids|October Draconids|अक्टूबर ड्रेकोनिड्स|10-06|10-10|195.4|17.5|54|20|5|21P/Giacobini-Zinner|Best in the evening. Usually quiet, with rare great storms, as in 1933 and 1946.|शाम को सबसे अच्छी। प्रायः शांत, पर 1933 और 1946 जैसे दुर्लभ तूफ़ान भी।
orionids|Orionids|ओरियोनिड्स|10-02|11-07|208|6.3|16|66|20|1P/Halley|The second shower of Halley's comet each year.|हैली धूमकेतु की वर्ष की दूसरी वर्षा।
southern-taurids|Southern Taurids|दक्षिणी टॉरिड्स|09-20|11-20|223|3.5|15|27|7|2P/Encke|Slow meteors, known for fireballs.|धीमी उल्काएँ, अग्निगोलों के लिए प्रसिद्ध।
northern-taurids|Northern Taurids|उत्तरी टॉरिड्स|10-20|12-10|230|3.9|22|29|5|2P/Encke|The northern branch of the same broad stream that Encke's comet runs in.|उसी चौड़ी धारा की उत्तरी शाखा, जिसमें एन्के धूमकेतु चलता है।
leonids|Leonids|लियोनिड्स|11-06|11-30|235.27|10.1|22|71|15|55P/Tempel-Tuttle|The fastest of all. In November 1833 they fell like snow over America.|सबसे तेज़। नवंबर 1833 में अमेरिका पर ये बर्फ़ की तरह बरसीं।
geminids|Geminids|जेमिनिड्स|12-04|12-20|262.2|7.5|33|35|150|3200 Phaethon (1983 TB)|The richest shower of the year, bright and of many colours.|वर्ष की सबसे समृद्ध वर्षा, चमकीली और बहुरंगी।
ursids|Ursids|अर्सिड्स|12-17|12-26|270.7|14.5|76|33|10|8P/Tuttle|A quiet shower near the pole star, around the winter solstice.|शीत अयनांत के आसपास ध्रुव तारे के पास शांत वर्षा।"""

WORDS = """Meteoroid|उल्कापिंड (अंतरिक्ष में)|A small rock in space, from a grain of dust to about one metre wide.|अंतरिक्ष में छोटा पत्थर, धूल के कण से लगभग एक मीटर तक।
Meteor|उल्का|The streak of light when a meteoroid burns up in the air: a shooting star.|वायुमंडल में जलते पिंड की प्रकाश-रेखा: टूटता तारा।
Fireball|अग्निगोला|A meteor brighter than Venus.|शुक्र से भी अधिक चमकीली उल्का।
Bolide|विस्फोटी उल्का|A fireball that explodes in the atmosphere.|वायुमंडल में फटने वाला अग्निगोला।
Meteorite|उल्काश्म|A piece that survives and lands. There are three kinds: stony, iron and stony-iron.|जो टुकड़ा बचकर धरती पर गिरे। तीन प्रकार: पाषाण, लौह और पाषाण-लौह।
Comet|धूमकेतु|A body of ice and dust, a dirty snowball from a few hundred metres to tens of kilometres wide. Near the Sun it grows a tail that points away from it.|बर्फ़ और धूल का पिंड, कुछ सौ मीटर से दसियों किलोमीटर चौड़ा। सूर्य के पास इसकी पूँछ बनती है, जो सदा सूर्य से उलटी दिशा में रहती है।
Kuiper Belt|काइपर पट्टी|A belt of icy bodies beyond Neptune. Most short-period comets come from there.|नेपच्यून से परे बर्फ़ीले पिंडों की पट्टी। अधिकतर अल्पकालिक धूमकेतु यहीं से आते हैं।
Oort Cloud|ऊर्ट बादल|A vast, far shell of icy bodies around the Sun, the home of long-period comets.|सूर्य के चारों ओर बर्फ़ीले पिंडों का बहुत दूर का विशाल खोल, दीर्घकालिक धूमकेतुओं का घर।
Radiant|उद्गम-बिंदु|The point from which the meteors of a shower seem to fly. A shower is named after the constellation it lies in.|वह बिंदु जहाँ से किसी वर्षा की उल्काएँ निकलती दिखती हैं। वर्षा का नाम उसी तारामंडल पर होता है।
Constellation|तारामंडल|One of the 88 regions that together cover the whole sky. The International Astronomical Union settled the list in 1922.|पूरे आकाश को ढकने वाले 88 क्षेत्रों में से एक। अंतरराष्ट्रीय खगोलीय संघ ने यह सूची 1922 में तय की।
Asterism|तारा-आकृति|A pattern people know that is not one of the 88, such as the Big Dipper or the Summer Triangle.|ऐसी जानी-पहचानी आकृति जो 88 में से एक नहीं है, जैसे सप्तर्षि या ग्रीष्म त्रिभुज।"""

# Messier or NGC number | name | Hindi
DEEP = """M1|Crab Nebula|कर्क नीहारिका|The wreck of a star seen to explode in 1054.|उस तारे के अवशेष, जो 1054 में फटते देखा गया।
M8|Lagoon Nebula|लैगून नीहारिका|A cloud where stars are being born.|तारों के जन्म का बादल।
M11|Wild Duck Cluster|जंगली बत्तख गुच्छ||
M13|Hercules Cluster|हरकुलीस गुच्छ|Several hundred thousand old stars in one ball.|एक गोले में कई लाख प्राचीन तारे।
M16|Eagle Nebula|गरुड़ नीहारिका|Home of the Pillars of Creation.|'सृष्टि के स्तंभ' यहीं हैं।
M17|Omega Nebula|ओमेगा नीहारिका||
M20|Trifid Nebula|त्रिफ़िड नीहारिका||
M22|Sagittarius Cluster|धनु गुच्छ||
M27|Dumbbell Nebula|डंबेल नीहारिका|The shell thrown off by a dying star.|मरते तारे का छोड़ा हुआ खोल।
M31|Andromeda Galaxy|देवयानी आकाशगंगा|The nearest great galaxy, 2.5 million light years away. Its light left when our ancestors first shaped stone.|सबसे निकट की बड़ी आकाशगंगा, 25 लाख प्रकाश-वर्ष दूर।
M33|Triangulum Galaxy|त्रिकोण आकाशगंगा||
M42|Orion Nebula|कालपुरुष नीहारिका|The nearest great nursery of stars, visible to the eye below Orion's belt.|तारों की सबसे निकट की बड़ी जन्मस्थली, कमरपेटी के नीचे आँख से दिखती है।
M44|Beehive Cluster|मधुछत्ता गुच्छ||
M45|Pleiades|कृत्तिका|The six Kṛttikās who nursed Kārttikeya, a young cluster about 440 light years away.|कार्त्तिकेय का पालन करने वाली छह कृत्तिकाएँ, लगभग 440 प्रकाश-वर्ष दूर।
M51|Whirlpool Galaxy|भँवर आकाशगंगा|The first galaxy in which spiral arms were seen, in 1845.|1845 में पहली बार इसी में सर्पिल भुजाएँ देखी गईं।
M57|Ring Nebula|वलय नीहारिका|A smoke ring blown by a dying star.|मरते तारे का छोड़ा धुएँ जैसा छल्ला।
M63|Sunflower Galaxy|सूरजमुखी आकाशगंगा||
M64|Black Eye Galaxy|काली आँख आकाशगंगा||
M81|Bode's Galaxy|बोडे की आकाशगंगा||
M82|Cigar Galaxy|सिगार आकाशगंगा||
M83|Southern Pinwheel|दक्षिणी चक्री||
M87|Virgo A|कन्या ए|In its heart is the first black hole ever pictured, in 2019.|इसके केंद्र में वह कृष्ण विवर है जिसका चित्र 2019 में सबसे पहले बना।
M97|Owl Nebula|उल्लू नीहारिका||
M101|Pinwheel Galaxy|चक्री आकाशगंगा||
M104|Sombrero Galaxy|सोम्ब्रेरो आकाशगंगा||
NGC5139|Omega Centauri|ओमेगा सेंटॉरी|The largest star cluster of our galaxy, some ten million stars.|हमारी आकाशगंगा का सबसे बड़ा तारागुच्छ, लगभग एक करोड़ तारे।
NGC104|47 Tucanae|47 टूकेनी||
NGC3372|Carina Nebula|नौतल नीहारिका|Around Eta Carinae, a star that may one day explode.|ईटा कराइनी के चारों ओर, जो कभी फट सकता है।
NGC869|Double Cluster|युग्म गुच्छ||
NGC7000|North America Nebula|उत्तर अमेरिका नीहारिका||
NGC253|Sculptor Galaxy|शिल्पकार आकाशगंगा||
NGC4755|Jewel Box|रत्न-पेटी||
NGC7293|Helix Nebula|हेलिक्स नीहारिका||
NGC2070|Tarantula Nebula|टैरेंटुला नीहारिका||
NGC2237|Rosette Nebula|रोज़ेट नीहारिका||"""
# id, name, Hindi, type, RA, Dec, size in minutes, magnitude, story, Hindi story (no place of their own in NGC 2000.0)
PLACES = [
 ["LMC", "Large Magellanic Cloud", "बड़ा मैगेलैनिक बादल", "Gx", 80.894, -69.756, 640, 0.9, "A small galaxy that keeps company with ours, about 160,000 light years away.", "हमारी आकाशगंगा की छोटी साथी, लगभग 1,60,000 प्रकाश-वर्ष दूर।"],
 ["SMC", "Small Magellanic Cloud", "छोटा मैगेलैनिक बादल", "Gx", 13.187, -72.829, 320, 2.7, "The smaller companion, about 200,000 light years away.", "छोटी साथी, लगभग 2,00,000 प्रकाश-वर्ष दूर।"],
 ["SgrA", "Heart of the Milky Way", "आकाशगंगा का केंद्र", "BH", 266.417, -29.008, 30, None, "Sagittarius A*: a black hole of four million Suns, about 26,000 light years away. Our Sun circles it.", "धनु ए*: चालीस लाख सूर्यों जितना कृष्ण विवर, लगभग 26,000 प्रकाश-वर्ष दूर। सूर्य इसी का चक्कर लगाता है।"],
 ["M45", None, None, "OC", 56.75, 24.117, 110, 1.6, None, None], ["M40", None, None, "D*", 185.552, 58.083, 1, 8.4, None, None],
 ["M24", "Sagittarius Star Cloud", "धनु तारा-मेघ", "Ast", 274.2, -18.55, 90, 4.6, None, None],
]
