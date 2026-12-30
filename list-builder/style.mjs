// The style of the names, as groups of words in WordNet. Edit these lists, run build.mjs and look at the names.
// A word counts by its most common meaning. A number picks another meaning of the group's own name, like season#2.
// The groups were found by scoring all of WordNet: in each, at least half of the words made good names.
const list=s=>s.raw[0].trim().split(/\s+/)

// Nouns: every word that is one of these kinds of things
export const kinds=list`
  animal flora#2 natural_object phenomenon formation#4 vehicle chemical_element instrument plant_material instrument#6 mineral body_of_water
  mechanism#5 parcel#3 defender preserver#3 crystal animal_material man#2 fluid#2 instrumentalist figure#6 rock#2 dry_land fuel dainty
  literary_composition ground#7 shelter tower edge_tool cutlery cutting_implement arms hour#2 clock_time indication#5 cake#3 force#5 layer#2
  song mythical_creature monster mythical_being alloy musician#2 platform biome biotic_community source_of_illumination natural_fiber time#5
  dicot_genus place color#5 frozen_dessert box triumph success plaything curve procession#2 port gap#2 passageway discharge oxide crewman
  fungus binary_compound dance_music#2 classical season#2 male_aristocrat warrior array deposit#8 halogen lever furnace commotion entrance
  access#3 hunter jar flash fire rider adventurer danger#3 vegetable_matter movable_barrier`

// but not when it is also one of these
export const notKinds=list`
  primate#2 worm parasite micro-organism arthropod_family toilet toilet#2 undergarment medicine#2 controlled_substance medical_instrument contraceptive
  bad_person unpleasant_person head_of_state clergyman religious_person slave woman child body_waste genitalia sexual_activity disease`

// Adjectives: the words WordNet puts with these, like glossy with bright
export const looks=list`
  chromatic rough large bright wet patterned thin ill-natured soft alarming worn tasty crooked joyous spirited tense covered adorned
  passionate ordinal angry achromatic agitated dirty full supernatural impressive cheerful noisy light intense fashionable rich robust
  sarcastic colorless playful noble permanent unpleasant abundant hot bold colored foolish tasteless asleep dangerous inclined smart
  unsteady extraordinary resolute invisible beautiful clear good fast elastic unconventional perplexed unstable active fancy sad penitent
  violent stylish opaque thoughtful energetic successful stormy curved slow unsettled imperfect cold warm damaged important elated tough
  stubborn dark smooth slippery quiet weak strange wooded nonmoving graceful wild enchanted brave uncontrolled artful unemotional lethargic
  disorderly lively indistinct sugary carved esoteric far hopeless scholarly perfect hungry sweet awake complex inactive tall dull covert
  happy alert first friendly forward sour closed concealed strong voluble unworldly toxic hairy tender delicate protected effervescent
  subsurface unaccompanied woody wise rural timid direct frivolous inarticulate crowded starry critical sudden generous uneven optimistic
  curly breakable prudent docile infernal unshapely reverberant awkward fragrant raised unpeaceful polished pointed blind shaded confused
  uninhabited concise careful mindful metallic adroit pure loose invulnerable unnoticed frozen lighted deep even wide distinct handmade
  spontaneous holy whole marine confident hurried extrasensory eager melodious pleasant varied rusted patient composed loyal round waxen
  hostile nautical inexplicable taciturn grateful ultimate mild woolen military glorious disobedient polite exact armed inhospitable ferric
  cloudy fortunate tidy thrifty calm breathless conic profound melted unforgiving wrinkled obedient unfrozen implacable mobile charged
  peripheral juicy cautious painted balanced excitable gutsy salty curious smoky armored untroubled fine feathered woven`

// Adjectives: a colour or material that people know well, like Umber or Obsidian
export const stuff=list`chromatic_color mineral gem rock#2 metal#1 alloy crystal wood#1 fur`

// Adjectives: words about these, like lunar for the moon and feline for cats
export const nature=list`
  animal flora#2 geological_formation body_of_water celestial_body atmospheric_phenomenon natural_phenomenon mineral metal#1 tree season time_of_day region#1`

// Beginnings and endings of mostly dull words
export const dullNoun=/(tion|sion|ment|ness|ity|ism|ance|ence|ancy|ency|ship|hood|person|woman|man)$/
export const dullAdj=/^(un(?!known|seen|ruly|canny|holy|tamed|dying|broken|stable|spoken|earthly)|non|pre|dis|mis|inter|intra|multi|trans|semi|anti|counter|over)|(able|ible|like|teenth|tieth|wide|onal|ual|ized|fied|ative|some)$/
