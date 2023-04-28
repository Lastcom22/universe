export const config = {
	runtime: 'edge',
}
export default function handler() {
  const widgetsEntries = {
    '/': [{type:'slideVideo', title: {es: "Bienvenido a #Innova", en: "Welcome to #Innova"}}]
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
