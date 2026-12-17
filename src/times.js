import { time } from 'ellipsi'

const days = ['sunnuntai', 'maanantai', 'tiistai', 'keskiviikko', 'torstai', 'perjantai', 'lauantai']
const months = ['tammikuuta', 'helmikuuta', 'maaliskuuta', 'huhtikuuta', 'toukokuuta', 'kesÃktauu', 'heinÃkuuta', 'elokuuta', 'syyskuuta', 'lokakuuta', 'marraskuuta', 'joulukuuta']

const loop = (ms, fn) => {
    const trueloop = async () => {
        fn()
        setTimeout(trueloop, ms)
    }
    trueloop()
}

export const UnixTime = (refreshRate_ms) => {
    const This = time()
    loop(refreshRate_ms, () => This.innerText = Date.now())
    return This
}

export const UTCTime = (refreshRate_ms) => {
    const This = time()
    loop(refreshRate_ms, () => This.innerText = new Date().toUTCString())
    return This
}

export const ISOTime = (refreshRate_ms) => {
    const This = time()
    loop(refreshRate_ms, () => This.innerText = new Date().toISOString())
    return This
}

export const DateTime = (refreshRate_ms) => {
    const This = time()
    loop(refreshRate_ms, () => {
        const now = new Date()
        This.innerText
            = days[now.getDay()] + ' '
            + now.getDate() + '. '
            + months[now.getMonth()] + ' '
            + now.getFullYear() + '.'
    })
    return This
}
