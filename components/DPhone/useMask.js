import GeoPhone from '../../classes/GeoPhone'
import attrMask from '../DMask/attrMask'
import { computed, ref, watch } from 'vue'

export default function useMask (
  props,
  input,
  propValue,
  onInput
) {
  const bindMask = attrMask({ props })

  const getCountry = (value = props.country) => GeoPhone.getInfo(
    typeof value === 'string' ? value.toUpperCase() : value
  ) || GeoPhone.getInfo()

  const country = getCountry()
  const mask = ref(country.phoneMaskFull)
  const code = ref(country.value)
  const flag = ref(country.icon)

  const setStart = () => {
    if (!propValue.value || propValue.value === '') {
      const country = GeoPhone.getInfo(code.value)
      input.value?.pasteValue(
        0,
        country.phoneCode.toString().replace(/[^0-9]+/ig, ''),
        false
      )
    }
  }
  const setCountry = (value, masksFull = undefined) => {
    if (value !== code.value || mask.value !== masksFull) {
      const country = GeoPhone.getInfo(value)

      if (masksFull === undefined) {
        masksFull = GeoPhone.getMaskByValue([propValue.value])?.masksFull
      }

      // console.log('masksFull', masksFull, GeoPhone.getMaskByValue([propValue.value])?.masksFull)
      mask.value = masksFull || country.phoneMaskFull
      code.value = value
      flag.value = country.icon

      return country
    } else {
      return undefined
    }
  }

  watch(
    [() => props.country, propValue],
    ([country, value], [prevCountry]) => {
      // An empty field shows the country from the property: when the property changes
      // or, if it is set, when the field is cleared
      if (
        !value &&
        (country !== prevCountry || country)
      ) {
        setCountry(getCountry(country).value)
      }
    }
  )

  return {
    bindMask,
    listMask: computed(() => {
      const data = []
      GeoPhone.getListSort().forEach(item => {
        data.push({
          icon: item.icon,
          text: item.text,
          value: item.value,
          suffix: item.suffix
        })
      })

      return data
    }),
    mask,
    code,
    flag,
    propPlaceholder: computed(() => {
      if (props.placeholder) {
        return props.placeholder
      } else if (props.filling) {
        const country = GeoPhone.getInfo(code.value)
        return `+${country.phoneCode}`
      } else {
        return undefined
      }
    }),

    setCountry,

    onInputCountry: event => {
      const info = GeoPhone.getMaskByValue(propValue.value)
      const country = setCountry(event.value)

      if (country) {
        input.value?.newValue(`${country.phoneCode}${info.phone}`)

        setTimeout(() => {
          if (input.value?.input) {
            input.value.input.focus()

            requestAnimationFrame(() => {
              input.value.input.selectionEnd = 999
              input.value.input.selectionStart = 999
            })
          }
        }, 120)
      }
    },
    onInputMask: event => {
      const info = GeoPhone.getMaskByValue(event.value)

      const isOtherCountry = info?.code && info.code !== code.value
      const isPhoneCode = event.value.replace(/[^0-9]/ig, '') === GeoPhone.getInfo(code.value)?.phoneCode?.toString().replace(/[^0-9]/ig, '')

      // Only the phone code of the current country is entered and it is shared
      // with another country (for example, +7 for KZ and RU): keep the selected country
      if (info?.code && !(isOtherCountry && isPhoneCode)) {
        setCountry(info.code, info.masksFull)
      }

      onInput(event)
    },
    onClick: event => {
      if (event.target === input.value?.input) {
        setStart()
      }
    },
    onBlur: () => {
      const country = GeoPhone.getInfo(code.value)

      if (propValue.value.replace(/[^0-9]/ig, '') === country.phoneCode) {
        input.value?.newValue('')
      }
    }
  }
}
