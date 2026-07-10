const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const db = {
  estudiantes: [
    {
      estudiante_id: 1,
      nombre: 'Sofia Martinez',
      grado: '6A',
      direccion: 'Cra. 12 #45-18',
      telefono_acudiente: '3001234567',
      ruta_id: 1,
    },
    {
      estudiante_id: 2,
      nombre: 'Mateo Rodriguez',
      grado: '8B',
      direccion: 'Calle 72 #10-31',
      telefono_acudiente: '3117654321',
      ruta_id: 2,
    },
    {
      estudiante_id: 3,
      nombre: 'Valentina Gomez',
      grado: '4C',
      direccion: 'Av. Central #22-04',
      telefono_acudiente: '3152223344',
      ruta_id: 1,
    },
    {
      estudiante_id: 4,
      nombre: 'Samuel Rojas',
      grado: '7A',
      direccion: 'Conjunto Robles Torre 3',
      telefono_acudiente: '3024451188',
      ruta_id: 4,
    },
    {
      estudiante_id: 5,
      nombre: 'Luciana Castro',
      grado: '5B',
      direccion: 'Calle 18 #6-42',
      telefono_acudiente: '3147778899',
      ruta_id: 3,
    },
    {
      estudiante_id: 6,
      nombre: 'Nicolas Medina',
      grado: '9A',
      direccion: 'Barrio La Esperanza Mz 12',
      telefono_acudiente: '3014445566',
      ruta_id: 5,
    },
    {
      estudiante_id: 7,
      nombre: 'Isabella Ruiz',
      grado: '3A',
      direccion: 'Av. Los Cedros #88-12',
      telefono_acudiente: '3169091122',
      ruta_id: 2,
    },
    {
      estudiante_id: 8,
      nombre: 'Tomas Herrera',
      grado: '10B',
      direccion: 'Cra. 5 #31-60',
      telefono_acudiente: '3008084422',
      ruta_id: 6,
    },
    {
      estudiante_id: 9,
      nombre: 'Mariana Leon',
      grado: '2C',
      direccion: 'Urbanizacion Primavera Casa 18',
      telefono_acudiente: '3126767676',
      ruta_id: 4,
    },
    {
      estudiante_id: 10,
      nombre: 'Emiliano Vargas',
      grado: '11A',
      direccion: 'Calle 91 #14-28',
      telefono_acudiente: '3173459876',
      ruta_id: 1,
    },
  ],
  rutas: [
    {
      ruta_id: 1,
      nombre: 'Ruta Norte',
      zona: 'Norte',
      hora_salida: '06:10',
      hora_llegada: '07:05',
    },
    {
      ruta_id: 2,
      nombre: 'Ruta Centro',
      zona: 'Centro',
      hora_salida: '06:25',
      hora_llegada: '07:15',
    },
    {
      ruta_id: 3,
      nombre: 'Ruta Sur',
      zona: 'Sur',
      hora_salida: '06:00',
      hora_llegada: '07:00',
    },
    {
      ruta_id: 4,
      nombre: 'Ruta Occidente',
      zona: 'Occidente',
      hora_salida: '06:18',
      hora_llegada: '07:12',
    },
    {
      ruta_id: 5,
      nombre: 'Ruta Campestre',
      zona: 'Veredas',
      hora_salida: '05:50',
      hora_llegada: '07:10',
    },
    {
      ruta_id: 6,
      nombre: 'Ruta Express Bachillerato',
      zona: 'Mixta',
      hora_salida: '06:35',
      hora_llegada: '07:05',
    },
  ],
  conductores: [
    {
      conductor_id: 1,
      nombre: 'Carlos Perez',
      licencia: 'C2-458721',
      telefono: '3204567890',
      estado: 'Activo',
    },
    {
      conductor_id: 2,
      nombre: 'Diana Torres',
      licencia: 'C3-837291',
      telefono: '3019876543',
      estado: 'Activo',
    },
    {
      conductor_id: 3,
      nombre: 'Luis Herrera',
      licencia: 'C2-102938',
      telefono: '3105556677',
      estado: 'Disponible',
    },
    {
      conductor_id: 4,
      nombre: 'Maribel Cano',
      licencia: 'C2-563820',
      telefono: '3132221987',
      estado: 'Activo',
    },
    {
      conductor_id: 5,
      nombre: 'Andres Salazar',
      licencia: 'C3-667410',
      telefono: '3189098877',
      estado: 'Disponible',
    },
    {
      conductor_id: 6,
      nombre: 'Paula Jimenez',
      licencia: 'C2-902114',
      telefono: '3004141516',
      estado: 'Inactivo',
    },
  ],
  vehiculos: [
    {
      vehiculo_id: 1,
      placa: 'ESK-214',
      capacidad: 24,
      modelo: 'Chevrolet NKR 2022',
      conductor_id: 1,
    },
    {
      vehiculo_id: 2,
      placa: 'BUS-708',
      capacidad: 32,
      modelo: 'Mercedes-Benz LO 2020',
      conductor_id: 2,
    },
    {
      vehiculo_id: 3,
      placa: 'VAN-119',
      capacidad: 18,
      modelo: 'Renault Master 2021',
      conductor_id: 3,
    },
    {
      vehiculo_id: 4,
      placa: 'KID-432',
      capacidad: 28,
      modelo: 'Volkswagen Volksbus 2023',
      conductor_id: 4,
    },
    {
      vehiculo_id: 5,
      placa: 'RTA-916',
      capacidad: 16,
      modelo: 'Hyundai H350 2022',
      conductor_id: 5,
    },
    {
      vehiculo_id: 6,
      placa: 'COL-305',
      capacidad: 36,
      modelo: 'International Escolar 2021',
      conductor_id: 2,
    },
  ],
};

const ids = {
  estudiantes: 'estudiante_id',
  rutas: 'ruta_id',
  conductores: 'conductor_id',
  vehiculos: 'vehiculo_id',
};

function nextId(collection) {
  const idKey = ids[collection];
  return db[collection].reduce((max, row) => Math.max(max, Number(row[idKey])), 0) + 1;
}

function registerCrud(collection) {
  const idKey = ids[collection];

  app.get(`/api/${collection}`, (_req, res) => {
    res.json(db[collection]);
  });

  app.post(`/api/${collection}`, (req, res) => {
    const item = { ...req.body, [idKey]: nextId(collection) };
    db[collection].push(item);
    res.status(201).json(item);
  });

  app.put(`/api/${collection}/:id`, (req, res) => {
    const id = Number(req.params.id);
    const index = db[collection].findIndex((item) => Number(item[idKey]) === id);

    if (index === -1) {
      return res.status(404).json({ message: 'Registro no encontrado' });
    }

    db[collection][index] = { ...req.body, [idKey]: id };
    res.json(db[collection][index]);
  });

  app.delete(`/api/${collection}/:id`, (req, res) => {
    const id = Number(req.params.id);
    const index = db[collection].findIndex((item) => Number(item[idKey]) === id);

    if (index === -1) {
      return res.status(404).json({ message: 'Registro no encontrado' });
    }

    const [deleted] = db[collection].splice(index, 1);
    res.json(deleted);
  });
}

Object.keys(ids).forEach(registerCrud);

app.get('/api/resumen', (_req, res) => {
  const vehiculosAsignados = db.vehiculos.filter((vehiculo) => vehiculo.conductor_id).length;
  const capacidadTotal = db.vehiculos.reduce((total, vehiculo) => total + Number(vehiculo.capacidad), 0);

  res.json({
    estudiantes: db.estudiantes.length,
    rutas: db.rutas.length,
    conductoresActivos: db.conductores.filter((conductor) => conductor.estado === 'Activo').length,
    vehiculosAsignados,
    capacidadTotal,
    ocupacionPromedio: Math.round((db.estudiantes.length / capacidadTotal) * 100),
    rutasEnServicio: new Set(db.estudiantes.map((estudiante) => estudiante.ruta_id)).size,
  });
});

app.listen(port, () => {
  console.log(`API de transporte escolar disponible en http://localhost:${port}/api`);
});
