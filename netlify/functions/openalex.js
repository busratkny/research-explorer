const OPENALEX_WORKS_URL = 'https://api.openalex.org/works'

export default async function openAlexProxy(request) {
  if (request.method !== 'GET') {
    return Response.json({ message: 'Only GET requests are supported.' }, { status: 405 })
  }

  const apiKey = process.env.OPENALEX_API_KEY
  if (!apiKey) {
    return Response.json({ message: 'OpenAlex is not configured. Set OPENALEX_API_KEY in the deployment environment.' }, { status: 503 })
  }

  const requestUrl = new URL(request.url)
  const openAlexUrl = new URL(OPENALEX_WORKS_URL)
  requestUrl.searchParams.forEach((value, key) => {
    if (key !== 'api_key') openAlexUrl.searchParams.set(key, value)
  })

  try {
    const openAlexResponse = await fetch(openAlexUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })

    return new Response(openAlexResponse.body, {
      status: openAlexResponse.status,
      headers: {
        'content-type': openAlexResponse.headers.get('content-type') || 'application/json',
        'cache-control': 'no-store',
      },
    })
  } catch {
    return Response.json({ message: 'Could not connect to the OpenAlex API.' }, { status: 502 })
  }
}
