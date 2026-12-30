/** State values are slugs (the FCT is "abuja"); city values are the names themselves. */
const STATES = [
  [
    'abia',
    'Abia',
    'Aba, Aba North, Aba South, Arochukwu, Bende, Ikwuano, Isiala Ngwa North, Isiala Ngwa South, Isuikwuato, Obi Ngwa, Ohafia, Osisioma, Ugwunagbo, Ukwa East, Ukwa West, Umu Nneochi, Umuahia, Umuahia North, Umuahia South',
  ],
  [
    'abuja',
    'Abuja (FCT)',
    'Abaji, Abuja Municipal, Apo, Asokoro, Bwari, Central Area, Durumi, Dutse, Galadimawa, Garki, Gwagwalada, Gwarinpa, Jabi, Jahi, Kado, Karu, Katampe, Kubwa, Kuje, Kwali, Life Camp, Lokogoma, Lugbe, Maitama, Nyanya, Utako, Wuse, Wuse 2',
  ],
  [
    'adamawa',
    'Adamawa',
    'Demsa, Fufure, Ganye, Gayuk, Gombi, Grie, Hong, Jada, Jimeta, Lamurde, Madagali, Maiha, Mayo Belwa, Michika, Mubi, Mubi North, Mubi South, Numan, Shelleng, Song, Toungo, Yola, Yola North, Yola South',
  ],
  [
    'akwa-ibom',
    'Akwa Ibom',
    'Abak, Eastern Obolo, Eket, Esit Eket, Essien Udim, Etim Ekpo, Etinan, Ibeno, Ibesikpo Asutan, Ibiono-Ibom, Ika, Ikono, Ikot Abasi, Ikot Ekpene, Ini, Itu, Mbo, Mkpat-Enin, Nsit-Atai, Nsit-Ibom, Nsit-Ubium, Obot Akara, Okobo, Onna, Oron, Oruk Anam, Udung-Uko, Ukanafun, Uruan, Urue-Offong/Oruko, Uyo',
  ],
  [
    'anambra',
    'Anambra',
    'Aguata, Anambra East, Anambra West, Anaocha, Awka, Awka North, Awka South, Ayamelum, Dunukofia, Ekwulobia, Ekwusigo, Idemili North, Idemili South, Ihiala, Njikoka, Nnewi, Nnewi North, Nnewi South, Obosi, Ogbaru, Onitsha, Onitsha North, Onitsha South, Orumba North, Orumba South, Oyi',
  ],
  [
    'bauchi',
    'Bauchi',
    "Alkaleri, Azare, Bauchi, Bogoro, Damban, Darazo, Dass, Gamawa, Ganjuwa, Giade, Itas/Gadau, Jama'are, Katagum, Kirfi, Misau, Ningi, Shira, Tafawa Balewa, Toro, Warji, Zaki",
  ],
  [
    'bayelsa',
    'Bayelsa',
    'Brass, Ekeremor, Kolokuma/Opokuma, Nembe, Ogbia, Sagbama, Southern Ijaw, Yenagoa',
  ],
  [
    'benue',
    'Benue',
    'Ado, Agatu, Apa, Buruku, Gboko, Guma, Gwer East, Gwer West, Katsina-Ala, Konshisha, Kwande, Logo, Makurdi, Obi, Ogbadibo, Ohimini, Oju, Okpokwu, Otukpo, Tarka, Ukum, Ushongo, Vandeikya',
  ],
  [
    'borno',
    'Borno',
    'Abadam, Askira/Uba, Bama, Bayo, Biu, Chibok, Damboa, Dikwa, Gubio, Guzamala, Gwoza, Hawul, Jere, Kaga, Kala/Balge, Konduga, Kukawa, Kwaya Kusar, Mafa, Magumeri, Maiduguri, Marte, Mobbar, Monguno, Ngala, Nganzai, Shani',
  ],
  [
    'cross-river',
    'Cross River',
    'Abi, Akamkpa, Akpabuyo, Bakassi, Bekwarra, Biase, Boki, Calabar, Calabar Municipal, Calabar South, Etung, Ikom, Obanliku, Obubra, Obudu, Odukpani, Ogoja, Yakuur, Yala',
  ],
  [
    'delta',
    'Delta',
    'Agbor, Aniocha North, Aniocha South, Asaba, Bomadi, Burutu, Effurun, Ethiope East, Ethiope West, Ika North East, Ika South, Isoko North, Isoko South, Ndokwa East, Ndokwa West, Okpe, Oshimili North, Oshimili South, Patani, Sapele, Udu, Ughelli, Ughelli North, Ughelli South, Ukwuani, Uvwie, Warri, Warri North, Warri South, Warri South West',
  ],
  [
    'ebonyi',
    'Ebonyi',
    'Abakaliki, Afikpo, Afikpo North, Afikpo South, Ebonyi, Ezza North, Ezza South, Ikwo, Ishielu, Ivo, Izzi, Ohaozara, Ohaukwu, Onicha',
  ],
  [
    'edo',
    'Edo',
    'Akoko-Edo, Auchi, Benin City, Egor, Ekpoma, Esan Central, Esan North-East, Esan South-East, Esan West, Etsako Central, Etsako East, Etsako West, Igueben, Ikpoba-Okha, Oredo, Orhionmwon, Ovia North-East, Ovia South-West, Owan East, Owan West, Uhunmwonde, Uromi',
  ],
  [
    'ekiti',
    'Ekiti',
    'Ado Ekiti, Efon, Ekiti East, Ekiti South-West, Ekiti West, Emure, Gbonyin, Ido Osi, Ijero, Ikere, Ikole, Ilejemeje, Irepodun/Ifelodun, Ise/Orun, Moba, Oye',
  ],
  [
    'enugu',
    'Enugu',
    'Aninri, Awgu, Enugu, Enugu East, Enugu North, Enugu South, Ezeagu, GRA Enugu, Igbo Etiti, Igbo Eze North, Igbo Eze South, Independence Layout, Isi Uzo, New Haven, Nkanu East, Nkanu West, Nsukka, Oji River, Trans-Ekulu, Udenu, Udi, Uzo-Uwani',
  ],
  [
    'gombe',
    'Gombe',
    'Akko, Balanga, Billiri, Dukku, Funakaye, Gombe, Kaltungo, Kwami, Nafada, Shongom, Yamaltu/Deba',
  ],
  [
    'imo',
    'Imo',
    'Aboh Mbaise, Ahiazu Mbaise, Ehime Mbano, Ezinihitte, Ideato North, Ideato South, Ihitte/Uboma, Ikeduru, Isiala Mbano, Isu, Mbaitoli, Ngor Okpala, Njaba, Nkwerre, Nwangele, Obowo, Oguta, Ohaji/Egbema, Okigwe, Onuimo, Orlu, Orsu, Oru East, Oru West, Owerri, Owerri Municipal, Owerri North, Owerri West',
  ],
  [
    'jigawa',
    'Jigawa',
    'Auyo, Babura, Biriniwa, Birnin Kudu, Buji, Dutse, Gagarawa, Garki, Gumel, Guri, Gwaram, Gwiwa, Hadejia, Jahun, Kafin Hausa, Kaugama, Kazaure, Kiri Kasama, Kiyawa, Maigatari, Malam Madori, Miga, Ringim, Roni, Sule Tankarkar, Taura, Yankwashi',
  ],
  [
    'kaduna',
    'Kaduna',
    "Barnawa, Birnin Gwari, Chikun, Giwa, Igabi, Ikara, Jaba, Jema'a, Kachia, Kaduna, Kaduna North, Kaduna South, Kafanchan, Kagarko, Kajuru, Kaura, Kauru, Kubau, Kudan, Lere, Makarfi, Malali, Sabon Gari, Sanga, Soba, Zangon Kataf, Zaria",
  ],
  [
    'kano',
    'Kano',
    'Ajingi, Albasu, Bagwai, Bebeji, Bichi, Bunkure, Dala, Dambatta, Dawakin Kudu, Dawakin Tofa, Doguwa, Fagge, Gabasawa, Garko, Garun Mallam, Gaya, Gezawa, Gwale, Gwarzo, Kabo, Kano, Kano Municipal, Karaye, Kibiya, Kiru, Kumbotso, Kunchi, Kura, Madobi, Makoda, Minjibir, Nasarawa, Rano, Rimin Gado, Rogo, Sabon Gari Kano, Shanono, Sumaila, Takai, Tarauni, Tofa, Tsanyawa, Tudun Wada, Ungogo, Warawa, Wudil',
  ],
  [
    'katsina',
    'Katsina',
    "Bakori, Batagarawa, Batsari, Baure, Bindawa, Charanchi, Dan Musa, Dandume, Danja, Daura, Dutsi, Dutsin Ma, Faskari, Funtua, Ingawa, Jibia, Kafur, Kaita, Kankara, Kankia, Katsina, Kurfi, Kusada, Mai'Adua, Malumfashi, Mani, Mashi, Matazu, Musawa, Rimi, Sabuwa, Safana, Sandamu, Zango",
  ],
  [
    'kebbi',
    'Kebbi',
    'Aleiro, Arewa Dandi, Argungu, Augie, Bagudo, Birnin Kebbi, Bunza, Dandi, Fakai, Gwandu, Jega, Kalgo, Koko/Besse, Maiyama, Ngaski, Sakaba, Shanga, Suru, Wasagu/Danko, Yauri, Zuru',
  ],
  [
    'kogi',
    'Kogi',
    'Adavi, Ajaokuta, Ankpa, Anyigba, Bassa, Dekina, Ibaji, Idah, Igalamela-Odolu, Ijumu, Kabba, Kabba/Bunu, Kogi, Lokoja, Mopa-Muro, Ofu, Ogori/Magongo, Okehi, Okene, Olamaboro, Omala, Yagba East, Yagba West',
  ],
  [
    'kwara',
    'Kwara',
    'Asa, Baruten, Edu, Ekiti, Ifelodun, Ilorin, Ilorin East, Ilorin South, Ilorin West, Irepodun, Isin, Kaiama, Moro, Offa, Oke Ero, Oyun, Pategi',
  ],
  [
    'lagos',
    'Lagos',
    'Agege, Agungi, Ajah, Ajeromi-Ifelodun, Alimosho, Allen, Amuwo-Odofin, Apapa, Badagry, Banana Island, Chevron, Egbeda, Epe, Eti-Osa, Festac Town, Gbagada, Ibeju-Lekki, Idimu, Ifako-Ijaiye, Ikeja, Ikeja GRA, Ikorodu, Ikota, Ikotun, Ikoyi, Ilupeju, Isheri, Isolo, Ketu, Kosofe, Lagos Island, Lagos Mainland, Lekki, Lekki Phase 1, Magodo, Maryland, Mushin, Ogba, Ojo, Ojodu, Ojota, Omole, Oniru, Opebi, Osapa London, Oshodi-Isolo, Sangotedo, Shomolu, Surulere, Victoria Island, Yaba',
  ],
  [
    'nasarawa',
    'Nasarawa',
    'Akwanga, Awe, Doma, Karu, Keana, Keffi, Kokona, Lafia, Mararaba, Masaka, Nasarawa, Nasarawa Egon, Obi, Toto, Wamba',
  ],
  [
    'niger',
    'Niger',
    'Agaie, Agwara, Bida, Borgu, Bosso, Chanchaga, Edati, Gbako, Gurara, Katcha, Kontagora, Lapai, Lavun, Magama, Mariga, Mashegu, Minna, Mokwa, Munya, Paikoro, Rafi, Rijau, Shiroro, Suleja, Tafa, Wushishi',
  ],
  [
    'ogun',
    'Ogun',
    'Abeokuta, Abeokuta North, Abeokuta South, Ado-Odo/Ota, Ewekoro, Ibafo, Ifo, Ijebu East, Ijebu North, Ijebu North East, Ijebu Ode, Ikenne, Imeko Afon, Ipokia, Mowe, Obafemi Owode, Odeda, Odogbolu, Ogun Waterside, Ota, Remo North, Sagamu, Sango Ota, Yewa North, Yewa South',
  ],
  [
    'ondo',
    'Ondo',
    'Akoko North-East, Akoko North-West, Akoko South-East, Akoko South-West, Akure, Akure North, Akure South, Ese Odo, Idanre, Ifedore, Ilaje, Ile Oluji/Okeigbo, Irele, Odigbo, Okitipupa, Ondo, Ondo East, Ondo West, Ose, Owo',
  ],
  [
    'osun',
    'Osun',
    'Atakumosa East, Atakumosa West, Ayedaade, Ayedire, Boluwaduro, Boripe, Ede, Ede North, Ede South, Egbedore, Ejigbo, Ife Central, Ife East, Ife North, Ife South, Ifedayo, Ifelodun, Ila, Ile-Ife, Ilesa, Ilesa East, Ilesa West, Irepodun, Irewole, Isokan, Iwo, Obokun, Odo Otin, Ola Oluwa, Olorunda, Oriade, Orolu, Osogbo',
  ],
  [
    'oyo',
    'Oyo',
    'Afijio, Akinyele, Atiba, Atisbo, Bodija, Egbeda, Ibadan, Ibadan North, Ibadan North-East, Ibadan North-West, Ibadan South-East, Ibadan South-West, Ibarapa Central, Ibarapa East, Ibarapa North, Ido, Irepo, Iseyin, Itesiwaju, Iwajowa, Kajola, Lagelu, Ogbomosho, Ogbomosho North, Ogbomosho South, Ogo Oluwa, Olorunsogo, Oluyole, Ona Ara, Orelope, Ori Ire, Oyo, Oyo East, Oyo West, Saki, Saki East, Saki West, Surulere',
  ],
  [
    'plateau',
    'Plateau',
    "Barkin Ladi, Bassa, Bokkos, Bukuru, Jos, Jos East, Jos North, Jos South, Kanam, Kanke, Langtang North, Langtang South, Mangu, Mikang, Pankshin, Qua'an Pan, Riyom, Shendam, Wase",
  ],
  [
    'rivers',
    'Rivers',
    'Abua/Odual, Ahoada East, Ahoada West, Akuku-Toru, Andoni, Asari-Toru, Bonny, Choba, D-Line, Degema, Eleme, Emohua, Etche, Gokana, GRA Port Harcourt, Ikwerre, Khana, Obio-Akpor, Obio/Akpor, Ogba/Egbema/Ndoni, Ogu/Bolo, Okrika, Omuma, Opobo/Nkoro, Oyigbo, Port Harcourt, Rumuokoro, Rumuola, Tai, Trans-Amadi, Woji',
  ],
  [
    'sokoto',
    'Sokoto',
    'Binji, Bodinga, Dange Shuni, Gada, Goronyo, Gudu, Gwadabawa, Illela, Isa, Kebbe, Kware, Rabah, Sabon Birni, Shagari, Silame, Sokoto, Sokoto North, Sokoto South, Tambuwal, Tangaza, Tureta, Wamako, Wurno, Yabo',
  ],
  [
    'taraba',
    'Taraba',
    'Ardo Kola, Bali, Donga, Gashaka, Gassol, Ibi, Jalingo, Karim Lamido, Kurmi, Lau, Sardauna, Takum, Ussa, Wukari, Yorro, Zing',
  ],
  [
    'yobe',
    'Yobe',
    'Bade, Bursari, Damaturu, Fika, Fune, Geidam, Gujba, Gulani, Jakusko, Karasuwa, Machina, Nangere, Nguru, Potiskum, Tarmuwa, Yunusari, Yusufari',
  ],
  [
    'zamfara',
    'Zamfara',
    'Anka, Bakura, Birnin Magaji/Kiyaw, Bukkuyum, Bungudu, Gummi, Gusau, Kaura Namoda, Maradun, Maru, Shinkafi, Talata Mafara, Tsafe, Zurmi',
  ],
];

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const CITIES = Object.fromEntries(STATES.map(([value, , names]) => [value, names.split(', ')]));

/** [{ value, label }] for the State select. */
export const NIGERIA_STATES = STATES.map(([value, label]) => ({ value, label }));

/** City, area and LGA names of a state, A–Z. */
export const citiesOf = (state) => CITIES[state] ?? [];

export const stateLabel = (state) =>
  NIGERIA_STATES.find((item) => item.value === state)?.label ?? '';

/** A saved city's name (older answers kept slugs such as "lekki-phase-1"). */
export const cityName = (state, value) =>
  value ? (citiesOf(state).find((name) => slug(name) === value) ?? value) : '';

/** Our state value for a name from Google or the API ("Lagos", "FCT", "Akwa Ibom State"), or ''. */
export function stateFromName(name = '') {
  const value = slug(name.replace(/\bstate\b/i, ''));
  if (['fct', 'federal-capital-territory', 'abuja'].includes(value)) return 'abuja';
  return CITIES[value] ? value : '';
}
