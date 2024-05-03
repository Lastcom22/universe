import { type dataCity } from '@/components/authentication/register';
import { fetchNewCityData } from '@/utils/geocode/apiService';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  
  const users = [
    {name: 'José Ángel', apellido: 'Guerra', email: 'joseangel.guerra@sgs.com', valueFieldGrupo: 'EHS', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Jesus', apellido: 'Esteban', email: 'jesus.esteban@sgs.com', valueFieldGrupo: 'EHS', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Eduardo', apellido: 'Izquierdo', email: 'eduardo.izquierdoacitores@sgs.com', valueFieldGrupo: 'EHS', valueFieldTypo: 'baja', city: 'Valladolid', country: 'Spain' },
    {name: 'Ana', apellido: 'Viñado', email: 'ana.vinado@sgs.com', valueFieldGrupo: 'EHS', valueFieldTypo: 'baja', city: 'Valencia', country: 'Spain' },
    {name: 'Roberto', apellido: 'Vaccari', email: 'roberto.vaccari@sgs.com', valueFieldGrupo: 'EHS', valueFieldTypo: 'baja', city: 'Barcelona', country: 'Spain' },
    {name: 'Joaquim Vergara', apellido: 'Bayerri', email: 'joaquim.vergarabayerri@sgs.com', valueFieldGrupo: 'EHS', valueFieldTypo: 'baja', city: 'Barcelona', country: 'Spain' },
    {name: 'David', apellido: 'Gómez', email: 'david.gomezfernandez@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Sergio', apellido: 'Lamas', email: 'sergio.lamascasas@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Feans-Mesoiro', country: 'Spain' },
    {name: 'Alberto', apellido: 'Santana', email: 'alberto.santana@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Juan', apellido: 'Cabello', email: 'juanrafael.cabello@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Córdoba', country: 'Spain' },
    {name: 'Patricia', apellido: 'Isla', email: 'patricia.isladelgado@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Rolando', apellido: 'Gartzia', email: 'rolando.gartzia@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Vitoria-Gasteiz', country: 'Spain' },
    {name: 'Sara', apellido: 'Dios', email: 'sara.diosmayan@sgs.com', valueFieldGrupo: 'Industrial', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Jorge', apellido: 'Ortíz', email: 'jorgeantonio.ortizcruces@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'Barcelona', country: 'Spain' },
    {name: 'Javier', apellido: 'Lorenzo', email: 'javier.lorenzogago@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Maria', apellido: 'Hidalgo', email: 'maria.hidalgoromero@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Maria', apellido: 'Lopez Villar', email: 'maria.lopezvillar@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Lorena', apellido: 'Dubra', email: 'lorena.dubra@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'A Coruña', country: 'Spain' },
    {name: 'Lucia', apellido: 'Fernandez Vidal', email: 'lucia.fernandezvidal@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'A Coruña', country: 'Spain' },
    {name: 'David', apellido: 'Olivares', email: 'david.olivaresvalladolid@sgs.com', valueFieldGrupo: 'CP', valueFieldTypo: 'alta', city: 'Alicante', country: 'Spain' },
    {name: 'Pablo', apellido: 'Sanchez Izquierdo', email: 'pablo.sanchezizquierdo@sgs.com', valueFieldGrupo: 'NR', valueFieldTypo: 'baja', city: 'Zaragoza', country: 'Spain' },
    {name: 'Ruben', apellido: 'Perales', email: 'ruben.peralespardo@sgs.com', valueFieldGrupo: 'NR', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Juan Antonio', apellido: 'Martin Berenguel', email: 'juanantonio.martinberenguel@sgs.com', valueFieldGrupo: 'NR', valueFieldTypo: 'baja', city: 'Vizcaya', country: 'Spain' },
    {name: 'Javier', apellido: 'Lopez Hermosilla', email: 'javier.gonzalezhermosilla@sgs.com', valueFieldGrupo: 'NR', valueFieldTypo: 'baja', city: 'Carboneras', country: 'Spain' },
    {name: 'David', apellido: 'Marrugo', email: 'davideduardo.marrugopulecio@sgs.com', valueFieldGrupo: 'NR', valueFieldTypo: 'baja', city: 'Las Palmas de Gran Canaria', country: 'Spain' },
    {name: 'Raul', apellido: 'Rodriguez Martin', email: 'raul.rodriguezmartin@sgs.com', valueFieldGrupo: 'NR', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Verónica', apellido: 'Chica Deves', email: 'veronica.chivadeves@sgs.com', valueFieldGrupo: 'BA', valueFieldTypo: 'baja', city: 'Valencia', country: 'Spain' },
    {name: 'Elvira', apellido: 'Rodríguez', email: 'elvira.rodriguez@sgs.com', valueFieldGrupo: 'BA', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Tamara Victoria', apellido: 'González Viturro', email: 'tamaravictoria.gonzalezviturro@sgs.com', valueFieldGrupo: 'BA', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Sofía', apellido: 'Lopez Lopez', email: 'sofia.lopezlopez@sgs.com', valueFieldGrupo: 'BA', valueFieldTypo: 'baja', city: 'Madrid', country: 'Spain' },
    {name: 'Sandra', apellido: 'Molina', email: 'sandra.molina@sgs.com', valueFieldGrupo: 'BA', valueFieldTypo: 'baja', city: 'Valencia', country: 'Spain' },
    {name: 'Alex', apellido: 'Badiola', email: 'alejandro.badiolacorbacho@sgs.com', valueFieldGrupo: 'BA', valueFieldTypo: 'baja', city: 'Bilbao', country: 'Spain' },
    {name: 'Maria', apellido: 'Perez Dueñas', email: 'maria.perezduenas@sgs.com', valueFieldGrupo: 'MIX', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Jaime', apellido: 'Sacristan Ramos', email: 'jaime.sacristanramos@sgs.com', valueFieldGrupo: 'MIX', valueFieldTypo: 'alta', city: 'Sevilla', country: 'Spain' },
    {name: 'Pablo', apellido: 'Mozo', email: 'pablo.mozogarcia@sgs.com', valueFieldGrupo: 'MIX', valueFieldTypo: 'alta', city: 'Gijion', country: 'Spain' },
    {name: 'Moises', apellido: 'Rodriguez Vallejo', email: 'moises.rodriguezvallejo@sgs.com', valueFieldGrupo: 'MIX', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
    {name: 'Juan', apellido: 'Cogolludo', email: 'juanfernando.cogolludotorres@sgs.com', valueFieldGrupo: 'MIX', valueFieldTypo: 'alta', city: 'Madrid', country: 'Spain' },
  ];

  try {
    const userCreations = users.map(async (u) => {
      const cityGeoname = await fetchNewCityData(u.city, u.country, true, true) as dataCity;

      let city = await prisma.cities.findFirst({
        where: {
          name: {
            contains: cityGeoname.formattedAddress,
            mode: 'insensitive'
          }
        }
      });

      if (!city) {
        city = await prisma.cities.create({
          data: {
            latitude: cityGeoname.latitude.toString(),
            longitude: cityGeoname.longitude.toString(),
            name: cityGeoname.formattedAddress,
            Countries: {
              connect: {
                name: 'Spain'
              }
            }
          }
        });
      }

      return prisma.user.create({
        data: {
          name: u.name,
          email: u.email,
          details: {
            create: {
              cityId: city.id,
              language: 'ES',
              firstName: u.name,
              firstLastName: u.apellido
            }
          },
          valueExtraFields: {
            create: [
              { value: u.valueFieldGrupo, userExtraFieldId: 'clvqc26k5000kid0czdk38sd3' },
              { value: u.valueFieldTypo, userExtraFieldId: 'clvqc7f3q000lid0c4cy4tyve' }
            ]
          }
        }
      });
    });

    const createdUsers = await Promise.all(userCreations);
    console.log('Users created:', createdUsers.length);
  } catch (e) {
    console.error('Error creating users:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });