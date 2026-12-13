import { db } from './db'

import { ampImages, defaultAmpImage } from '../data/ampImages'
import { createId } from '../lib/createId'

const imageById = Object.fromEntries(
  ampImages.map(image => [
    image.id,
    image.src,
  ])
)

const seedAmps = [
  {
    id: '1',
    name: 'Deluxe Reverb 65',
    brand: 'Fender',
    image:
      imageById['fender-65-deluxe-reverb'] ??
      defaultAmpImage,
    description: 'Um clássico dos anos 60, conhecido pelo clean cristalino, brilho característico e reverb de mola icônico',
  },
  {
    id: '2',
    name: 'AC30',
    brand: 'Vox',
    image:
      imageById['vox-ac30'] ??
      defaultAmpImage,
    description: 'Ícone britânico desde os anos 60, famoso pelo timbre brilhante, aberto e pelos agudos cintilantes (chime)',
  },
  {
    id: '3',
    name: 'JCM 800',
    brand: 'Marshall',
    image:
      imageById['marshall-jcm-800'] ??
      defaultAmpImage,
    description: 'Um dos amplificadores mais emblemáticos do rock dos anos 80, referência em timbres britânicos de crunch e distorção',
  },
  {
    id: '4',
    name: 'Studio Signature',
    brand: 'Two Rock',
    image:
      imageById['two-rock-studio-signature'] ??
      defaultAmpImage,
    description: 'Amplificador boutique americano, reconhecido pelo clean refinado, dinâmica excepcional e excelente resposta a pedais',
  },
  {
    id: '5',
    name: '5150 III',
    brand: 'EVH',
    image:
      imageById['evh-5150-iii'] ??
      defaultAmpImage,
    description: 'Desenvolvido a partir da busca sonora de Eddie Van Halen, combina clean, crunch e high gain moderno em um amplificador versátil',
  },
  {
    id: '6',
    name: 'Custom / Outro',
    brand: 'Generic',
    image: defaultAmpImage,
    description: 'Use no lugar de amplificadores que ainda não estão no catálogo',
  },
]

export async function seedDatabase() {
  const existingAmps =
    await db.amps.toArray()

  if (existingAmps.length === 0) {
    await db.amps.bulkAdd(seedAmps)
  } else {
    const missingSeedAmps = seedAmps.filter(
      seedAmp =>
        !existingAmps.some(
          amp => amp.id === seedAmp.id
        )
    )

    if (missingSeedAmps.length > 0) {
      await db.amps.bulkPut(
        missingSeedAmps
      )
    }
  }

  const presetCount =
    await db.presets.count()

  if (presetCount > 0) {
    return
  }

  let defaultSetlist =
    await db.setlists
      .where('name')
      .equals('My Presets')
      .first()

  if (!defaultSetlist) {
    const id = createId()

    defaultSetlist = {
      id,
      name: 'My Presets',
      description:
        'Default preset collection',
      order: 0,
    }

    await db.setlists.add(
      defaultSetlist
    )
  }
  

  await db.presets.bulkAdd([
    {
      id: createId(),

      name: 'Fusion Lead',

      ampId: '4',

      description:
        'Lead fusion moderno',

      setlistId:
        defaultSetlist.id,

      tags: [
        'fusion',
        'lead',
      ],

      order: 0,
    },

    {
      id: createId(),

      name: 'Metal Rhythm',

      ampId: '5',

      description:
        'Base pesada moderna',

      setlistId:
        defaultSetlist.id,

      tags: ['metal'],

      order: 1,
    },
  ])
}
