export const config = {
	runtime: 'edge',
}
export default function handler() {
  const widgetsEntries = {
    '/': ['slideVideo']
  };

  return new Response(
	JSON.stringify(widgetsEntries),
	{
		status: 200,
		headers: {
			'content-type': 'application/json'
		}
	}
  )
}
