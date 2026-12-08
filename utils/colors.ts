const COLORS = ['#E5484D', '#3B82F6', '#2F9E6F', '#F59E0B', '#8B5CF6', '#EC4899']
// the same name always gets the same avatar colour
export const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]
