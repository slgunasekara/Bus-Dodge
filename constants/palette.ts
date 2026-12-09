export const C = {
    navy: '#12161F',
    card: '#1B2130',
    road: '#2B2F36',
    yellow: '#FFC933',
    text: '#F4F6FA',
    sub: '#9AA3B5',
    red: '#FF5C5C',
    green: '#4F9D3A'
}
export type SkinId = 'yellow' | 'red' | 'blue'
export const SKINS: { id: SkinId; name: string; color: string }[] = [
    {id: 'yellow', name: 'Yellow', color: '#FFC933'},
    {id: 'red', name: 'Red', color: '#E5484D'},
    {id: 'blue', name: 'Blue', color: '#3B82F6'}
]
export const skinColor = (id: SkinId) => SKINS.find(s => s.id === id)?.color ?? '#FFC933'
