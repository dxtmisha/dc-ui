import useProps from '@/components/InteractiveDemo/useProps'
import GeoPhone from '../../../classes/GeoPhone'
import { props } from '../../../components/DPhone/props'
import { Field } from '@/media/demo/Field'
import { Input } from '@/media/demo/Input'
import { Mask } from '@/media/demo/Mask'

const listCountry = ['RU', 'KZ', 'BY', 'UA', 'US', 'GB', 'DE'].map(value => {
  const { icon, text } = GeoPhone.getInfo(value)
  return { icon, text, value }
})

export const optionsInput = useProps(props, {
  adaptive: Field.carcassFieldAdaptive,
  appearance: Field.carcassFieldAppearance,
  country: {
    list: [
      { value: undefined },
      ...listCountry
    ]
  },
  size: Field.carcassFieldSize,
  type: Input.inputType,
  value: Mask.maskValue
})
