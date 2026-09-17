/** Community is browse-only: no Google auth and no user-generated writes on this site. */
export const COMMUNITY_IS_READ_ONLY = true as const

export const COMMUNITY_READ_ONLY_MESSAGE =
  'The Founders Lounge is read-only. Posting and reactions are disabled.'

export function rejectCommunityWrite(): { error: string } {
  return { error: COMMUNITY_READ_ONLY_MESSAGE }
}
