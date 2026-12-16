import { mkdir, writeFile } from 'node:fs/promises'
import config from './config.json' with { type: 'json' }

const token = process.env.GITHUB_TOKEN
if (!token) {
  console.log('No GITHUB_TOKEN. Keeping cached data or using labeled samples.')
  process.exit(0)
}

async function query(fields, variables = {}, args = '') {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query($login:String!${args}) { user(login:$login) { ${fields} } }`,
      variables: { login: config.username, ...variables }
    })
  })
  if (!response.ok) throw Error(`GitHub returned ${response.status}`)
  const { data, errors } = await response.json()
  if (errors || !data?.user) throw Error(JSON.stringify(errors || 'Unknown GitHub user'))
  return data.user
}

const { followers, contributionsCollection: c } = await query(`
  followers { totalCount }
  contributionsCollection {
    totalCommitContributions totalPullRequestContributions totalIssueContributions
    contributionCalendar {
      totalContributions
      weeks { contributionDays { date contributionCount contributionLevel } }
    }
  }`)
const data = {
  username: config.username, followers: followers.totalCount,
  commits: c.totalCommitContributions, prs: c.totalPullRequestContributions,
  issues: c.totalIssueContributions, calendar: c.contributionCalendar,
  stars: 0, repos: 0, languages: {}
}
const languageFields = 'edges { size node { name } } pageInfo { hasNextPage endCursor }'
let cursor = null
do {
  const { repositories } = await query(`
    repositories(first:50, after:$cursor, privacy:PUBLIC, ownerAffiliations:[OWNER]) {
      pageInfo { hasNextPage endCursor }
      nodes { name isFork stargazerCount languages(first:100) { ${languageFields} } }
    }`, { cursor }, ', $cursor:String')
  for (const repo of repositories.nodes) {
    data.repos++
    data.stars += repo.stargazerCount
    if (repo.isFork) continue
    let page = repo.languages
    while (page) {
      for (const { size, node } of page.edges)
        data.languages[node.name] = (data.languages[node.name] || 0) + size
      if (!page.pageInfo.hasNextPage) break
      const { repository } = await query(`repository(name:$name) {
        languages(first:100, after:$cursor) { ${languageFields} }
      }`, { name: repo.name, cursor: page.pageInfo.endCursor }, ', $name:String!, $cursor:String!')
      page = repository.languages
    }
  }
  cursor = repositories.pageInfo.hasNextPage ? repositories.pageInfo.endCursor : null
} while (cursor)

await mkdir(new URL('data/', import.meta.url), { recursive: true })
await writeFile(new URL('data/github.json', import.meta.url), JSON.stringify(data, null, 2))
