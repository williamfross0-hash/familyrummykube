// Mission, subject, image credit, and NASA archive record, in deck order.
const galaxyPhotos = [
  [
    "Webb",
    "Cosmic Cliffs",
    "NASA, ESA, CSA, STScI, Webb ERO Production Team",
    "https://images.nasa.gov/details/carina_nebula"
  ],
  [
    "Hubble",
    "Sombrero Galaxy",
    "NASA/STScI/AURA",
    "https://images.nasa.gov/details/PIA15226"
  ],
  [
    "Voyager 1",
    "Saturn through the C ring",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA01374"
  ],
  [
    "Chandra",
    "Cassiopeia A",
    "NASA image archive",
    "https://images.nasa.gov/details/0401563"
  ],
  [
    "Spitzer",
    "Helix Nebula",
    "NASA/JPL-Caltech/ESA",
    "https://images.nasa.gov/details/PIA03678"
  ],
  [
    "GALEX",
    "Andromeda in ultraviolet",
    "NASA/JPL-Caltech",
    "https://images.nasa.gov/details/PIA15416"
  ],
  [
    "WISE",
    "Soul Nebula",
    "NASA/JPL-Caltech/UCLA",
    "https://images.nasa.gov/details/PIA13014"
  ],
  [
    "Apollo 8",
    "Earthrise",
    "NASA image archive",
    "https://images.nasa.gov/details/as08-14-2383"
  ],
  [
    "Apollo 11",
    "Buzz Aldrin on the Moon",
    "NASA image archive",
    "https://images.nasa.gov/details/as11-40-5903"
  ],
  [
    "Apollo 15",
    "Hadley Delta",
    "NASA image archive",
    "https://images.nasa.gov/details/as15-85-11437"
  ],
  [
    "Apollo 17",
    "The Blue Marble",
    "NASA image archive",
    "https://images.nasa.gov/details/as17-148-22727"
  ],
  [
    "Gemini IV",
    "Gemini spacewalk",
    "NASA image archive",
    "https://images.nasa.gov/details/S65-34635"
  ],
  [
    "Mercury",
    "Friendship 7 lifts off",
    "NASA",
    "https://images.nasa.gov/details/KSC-62PC-0011"
  ],
  [
    "Endeavour",
    "Endeavour clears the tower",
    "NASA image archive",
    "https://images.nasa.gov/details/KSC-2011-3743"
  ],
  [
    "Discovery",
    "Deploying Hubble",
    "NASA image archive",
    "https://images.nasa.gov/details/s31-04-027"
  ],
  [
    "ISS",
    "Aurora on the horizon",
    "NASA image archive",
    "https://images.nasa.gov/details/iss073e0293986"
  ],
  [
    "Artemis I",
    "Orion and Earth",
    "NASA image archive",
    "https://images.nasa.gov/details/art001e000666"
  ],
  [
    "LRO",
    "Tycho’s central peak",
    "NASA image archive",
    "https://images.nasa.gov/details/GSFC_20171208_Archive_e001828"
  ],
  [
    "Clementine",
    "The lunar horizon",
    "NASA/JPL/USGS",
    "https://images.nasa.gov/details/PIA00434"
  ],
  [
    "MESSENGER",
    "Caloris Basin in color",
    "NASA/Johns Hopkins University Applied Physics Laboratory/Arizona State University/Carnegie Institution of Washington. Image reproduced courtesy of <i>Science</i>/AAAS.",
    "https://images.nasa.gov/details/PIA10359"
  ],
  [
    "Mariner 10",
    "Mercury’s outgoing hemisphere",
    "NASA/JPL/Northwestern University",
    "https://images.nasa.gov/details/PIA02418"
  ],
  [
    "Magellan",
    "Ushas Mons in radar",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA00272"
  ],
  [
    "Mariner 4",
    "First close view of Mars",
    "NASA/JPL-Caltech/Dan Goods",
    "https://images.nasa.gov/details/PIA14032"
  ],
  [
    "Viking 1",
    "First color view from Viking 1",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA00563"
  ],
  [
    "Viking 2",
    "Frost at Viking 2",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA00573"
  ],
  [
    "Pathfinder / Sojourner",
    "Sojourner and Yogi",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA00766"
  ],
  [
    "Spirit",
    "Sunset at Gusev Crater",
    "NASA/JPL/Texas A&M/Cornell",
    "https://images.nasa.gov/details/PIA07997"
  ],
  [
    "Opportunity",
    "Perseverance Valley",
    "NASA/JPL-Caltech/Cornell Univ./Arizona State Univ.",
    "https://images.nasa.gov/details/PIA22074"
  ],
  [
    "Curiosity",
    "Selfie at Mont Mercou",
    "NASA/JPL-Caltech/MSSS",
    "https://images.nasa.gov/details/PIA24543"
  ],
  [
    "Perseverance",
    "Perseverance and Ingenuity",
    "NASA/JPL-Caltech/MSSS",
    "https://images.nasa.gov/details/PIA24542"
  ],
  [
    "Ingenuity",
    "Backshell from the air",
    "NASA/JPL-Caltech",
    "https://images.nasa.gov/details/PIA25219"
  ],
  [
    "Mars Reconnaissance Orbiter",
    "Frosty Martian dunes",
    "NASA/JPL-Caltech/University of Arizona",
    "https://images.nasa.gov/details/PIA26517"
  ],
  [
    "Mars Odyssey",
    "Capen Crater",
    "NASA/JPL-Caltech/ASU",
    "https://images.nasa.gov/details/PIA19022"
  ],
  [
    "Mars Global Surveyor",
    "Mid-latitude gullies",
    "NASA/JPL/Malin Space Science Systems",
    "https://images.nasa.gov/details/PIA03591"
  ],
  [
    "Phoenix",
    "Dodo-Goldilocks trench",
    "NASA/JPL-Caltech/University of Arizona/Texas A&M University",
    "https://images.nasa.gov/details/PIA10903"
  ],
  [
    "InSight",
    "Seismometer on Mars",
    "NASA/JPL-Caltech",
    "https://images.nasa.gov/details/PIA22956"
  ],
  [
    "Voyager 2",
    "Neptune in full view",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA01492"
  ],
  [
    "Galileo",
    "Europa’s fractured ice",
    "NASA/JPL-Caltech/SETI Institute",
    "https://images.nasa.gov/details/PIA19048"
  ],
  [
    "Juno",
    "Jupiter’s southern storms",
    "NASA image archive",
    "https://images.nasa.gov/details/PIA21641"
  ],
  [
    "Cassini",
    "Saturn eclipses the Sun",
    "NASA/JPL-Caltech/SSI",
    "https://images.nasa.gov/details/PIA17172"
  ],
  [
    "New Horizons",
    "Pluto’s mountains and haze",
    "NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute",
    "https://images.nasa.gov/details/PIA19948"
  ],
  [
    "Dawn",
    "Occator’s bright deposits",
    "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA",
    "https://images.nasa.gov/details/PIA20653"
  ],
  [
    "NEAR Shoemaker",
    "The saddle of Eros",
    "NASA/JPL/JHUAPL",
    "https://images.nasa.gov/details/PIA02900"
  ],
  [
    "Deep Impact",
    "Impact flash on Tempel 1",
    "NASA/JPL-Caltech/UMD",
    "https://images.nasa.gov/details/PIA02137"
  ],
  [
    "Stardust",
    "Comet Wild 2",
    "NASA/JPL-Caltech",
    "https://images.nasa.gov/details/PIA05004"
  ],
  [
    "Deep Space 1",
    "Comet Borrelly",
    "NASA/JPL",
    "https://images.nasa.gov/details/PIA03501"
  ],
  [
    "Solar Dynamics Observatory",
    "Sunspot and solar flare",
    "NASA image archive",
    "https://images.nasa.gov/details/GSFC_20171208_Archive_e000920"
  ],
  [
    "Terra",
    "Hurricane Sandy",
    "NASA image archive",
    "https://images.nasa.gov/details/GSFC_20171208_Archive_e001628"
  ],
  [
    "Landsat 7",
    "Lena River Delta",
    "NASA image archive",
    "https://images.nasa.gov/details/GSFC_20171208_Archive_e002160"
  ],
  [
    "DSCOVR",
    "The Moon crosses Earth",
    "NOAA",
    "https://images.nasa.gov/details/from-a-million-miles-away-nasa-camera-shows-moon-crossing-face-of-earth_20129140980_o"
  ],
  [
    "OSIRIS-REx",
    "Asteroid Bennu",
    "NASA/Goddard/University of Arizona",
    "https://science.nasa.gov/resource/bennu-mosaic/"
  ],
  [
    "DART",
    "Final approach to Dimorphos",
    "NASA/Johns Hopkins APL",
    "https://science.nasa.gov/asset/hubble/surface-image-of-dimorphos/"
  ]
];
