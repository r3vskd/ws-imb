

![][image1]

**[Introducción	3](#heading=)**

[Estándar y convenciones	3](#estándar-y-convenciones)

[Autenticación	3](#autenticación)

[Códigos de Estado HTTP Comunes	3](#códigos-de-estado-http-comunes)

[**1\. Inicio Rápido	4**](#1.-inicio-rápido)

[Autenticación	4](#autenticación-1)

[Header requerido	4](#header-requerido)

[**2\. Endpoints	4**](#2.-endpoints)

[2.1 Buscar Propiedades	4](#2.1-buscar-propiedades)

[Cuerpo de la petición (JSON)	4](#cuerpo-de-la-petición-\(json\))

[Respuesta de la petición (JSON)	6](#respuesta-de-la-petición-\(json\))

[2.2 Consulta de una propiedad	8](#2.2-consulta-de-una-propiedad)

[Parámetros de Ruta	8](#parámetros-de-ruta)

[Respuesta de la petición (JSON)	8](#respuesta-de-la-petición-\(json\)-1)

[2.3 Listar Propiedades	9](#2.3-listar-propiedades)

[Cuerpo de la petición (JSON)	9](#cuerpo-de-la-petición-\(json\)-1)

[Respuesta de la petición (JSON)	9](#respuesta-de-la-petición-\(json\)-2)

[2.4 Listar amenidades disponibles	10](#2.4-listar-amenidades-disponibles)

[Respuesta de la petición (JSON)	11](#respuesta-de-la-petición-\(json\)-3)

[2.5 Buscar ubicaciones	11](#2.5-buscar-ubicaciones)

[Parámetros de la URL (JSON)	11](#parámetros-de-la-url-\(json\))

[Respuesta de la petición (JSON)	12](#respuesta-de-la-petición-\(json\)-4)

[2.6 Listar operaciones disponibles	12](#2.6-listar-operaciones-disponibles)

[Respuesta de la petición (JSON)	12](#respuesta-de-la-petición-\(json\)-5)

[2.7 Contactar agente	13](#2.7-contactar-agente)

[Esquema (JSON)	13](#esquema-\(json\))

[Respuesta de la petición (JSON)	13](#respuesta-de-la-petición-\(json\)-6)

[**3\. Modelos de Datos	13**](#3.-modelos-de-datos)

[3.1 Objeto Propiedad	13](#3.1-objeto-propiedad)

[3.2 Objeto Geolocalización	18](#3.2-objeto-geolocalización)

[3.3 Objeto Grupo de Amenidades	18](#3.3-objeto-grupo-de-amenidades)

[3.4 Objeto Amenidad	19](#3.4-objeto-amenidad)

[3.5 Objeto Operación	19](#3.5-objeto-operación)

[**4\. Soporte	19**](#4.-soporte)

[Contacto de Soporte	19](#contacto-de-soporte)

# **Introducción**

**Versión:** 1.0.0  
**URL Base:** [https\://api.nocnok.com](https://api.nocnok.com)   
**Descripción:** Esta API permite implementar su propio sitio web utilizando la información de sus propiedades en Nocnok.

## **Estándar y convenciones** {#estándar-y-convenciones}

**Estructura:** Los datos están en JSON.  
**Nombramiento:** Los nombres de campos están en camelCase. No hay guiones en los nombres de campos.  
**Datos:** Las fechas están en ISO 8601\. Los tipos de moneda están en ISO 4217 con código de 3 letras. Las ubicaciones están basadas en el catálogo de SEPOMEX.

## **Autenticación** {#autenticación}

La API de integración de Nocnok utiliza API Key para autenticar las solicitudes. Puede ver y administrar su API Key en Configuraciones de la cuenta.

Todas las solicitudes a los endpoints de integración requieren el header (x-api-key) de autenticación activo .

El API solo debe ser consumido desde un servidor (Servidor a Servidor) para no exponer el API Key.

## **Códigos de Estado HTTP Comunes** {#códigos-de-estado-http-comunes}

| Código | Significado | Descripción |
| ----- | :---- | :---- |
| **200** | OK | Éxito. La solicitud se procesó correctamente. |
| **400** | Bad Request | Solicitud incorrecta. El cuerpo o los parámetros son inválidos. |
| **401** | Unauthorized | No autorizado. La autenticación falló o no fue proporcionada. |
| **404** | Not Found | No encontrado. El recurso solicitado no existe. |
| **429** | Too Many Requests | Límite de solicitudes excedido. Espera antes de reintentar. |
| **500** | Internal Server Error | Error interno del servidor. Ocurrió un error inesperado. |

## 

# **1\. Inicio Rápido** {#1.-inicio-rápido}

### 

## **Autenticación** {#autenticación-1}

Todas las solicitudes al API deben autenticarse a través del encabezado de autorización. Un API Key es un token de acceso que proporciona el cliente cuando realiza llamadas a la API.

### 

## **Header requerido** {#header-requerido}

| Header | Descripción |
| :---- | :---- |
| x-api-key | Token de acceso obtenido del CRM de Nocnok. |

## 

# **2\. Endpoints**  {#2.-endpoints}

A través de nuestros endpoints, los clientes pueden integrar y alimentar su propio sitio web automáticamente con la información de su cuenta Nocnok.

### 

## **2.1 Buscar Propiedades** {#2.1-buscar-propiedades}

Devuelve una lista paginada de propiedades publicadas.

| POST | https\://api.nocnok.com/v1/sites/properties/search |
| :---: | :---- |

### **Cuerpo de la petición (JSON)** {#cuerpo-de-la-petición-(json)}

```json
{
    // Filters
    "categories": [],
    "types": [],
    "operation": null, //"Sale",
    "fromPrice": null,
    "toPrice": null,
    "fromBedrooms": null,
    "toBedrooms": null,
    "fromBathrooms": null,
    "toBathrooms": null,
    "fromConstructionSize": null,
    "toConstructionSize": null,
    "fromLotSize": null,
    "toLotSize": null,
    "fromLevels": null,
    "toLevels": null,
    "fromParkingSpaces": null,
    "toParkingSpaces": null,
    "locations": [],
    "features": [],
    // Paging
    "pageNumber": null,
    "pageSize": null,
    // Sorting
    "sortBy": null,
    "sortDirection": null
}
```

### 

| Parámetro | Tipo | Descripción |
| ----- | ----- | ----- |
| categories | *Array de string* | Categorias: Habitational → Uso habitacional Commercial → Uso comercial Industrial → Uso industrial |
| types | *Array de string* | Tipos: House → Casa Apartment → Departamento Land → Terreno Ranch → Finca/Rancho CountryHouse → Quinta Warehouse → Bodega Shop → Local MedicalOffice → Consultorio Office → Oficina Building → Edificio Hotel → Hotel IndustrialWarehouse → Nave industrial |
| operation | *string* | Operación: Sale → Venta Rent → Renta Lodging → Alojamiento Foreclosure → Remate |
| fromPrice | *double* | Desde precio. |
| toPrice | *double* | Hasta precio. |
| fromBedrooms | *integer* | Desde habitaciones. |
| toBedrooms | *integer* | Hasta habitaciones. |
| fromBathrooms | *integer* | Desde baños. |
| toBathrooms | *integer* | Hasta baños. |
| fromConstructionSize | *double* | Desde m2 de construcción, |
| toConstructionSize | *double* | Hasta m2 de construcción, |
| fromLotSize | *double* | Desde m2 de terreno, |
| toLotSize | *double* | Hasta m2 de terreno, |
| fromLevels | *integer* | Desde niveles. |
| toLevels | *integer* | Hasta niveles. |
| fromParkingSpaces | *integer* | Desde estacionamientos. |
| toParkingSpaces | *integer* | Hasta estacionamientos. |
| locations | *Array de string* | Arreglo de ubicaciones (Obtenidas por medio del endpoint de buscar ubicaciones). |
| features | *Array de string* | Arreglo de amenidades. |
| pageNumber | *integer* | Número de página de la lista. |
| pageSize | *integer* | Número de resultados por página. Máximo: 100\. Default=30. Mínimo=10 |
| sortBy | *string* | Ordenar por: Code → Código CreatedAt → Fecha de creación LastModifiedAt → Fecha de última modificación StatusDate → Fecha de Publicación Price→ Precio |
| sortDirection | *string* | Dirección del ordenamiento: Ascending → Ascendente Descending → Descendente |

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)}

Lista paginada de objetos propiedad. (Response):

```json
{
    "success": true,
    "statusCode": 200,
    "data": {
        "pageNumber": 1,
        "pageSize": 30,
        "pageCount": 30,
        "totalItems": 58,
        "items": [
            {
                "code": "NN-XYZ999",
                "title": "Casa en Venta en Residencial Punta Esmeralda, Juárez, Nuevo León",
                "description": "Casa de 2 plantas en fraccionamiento cerrado y con excelente ubicación a 2 cuadras de la caseta de vigilancia...",
                "category": "Habitational",
                "type": "House",
                "subtype": "StandAlone",
                "currencyCode": "MXN",
                "isSale": true,
                "salePrice": 2790000.0,
                "salePriceText": "2,790,000 MXN",
                "salePriceType": "Total",
                "isRent": false,
                "isLodging": false,
                "isForeclosure": false,
                "maintenanceFee": 0.0,
                "maintenanceFeeText": "",
                "bedrooms": 3,
                "bathrooms": 3,
                "fullBathrooms": 2,
                "halfBathrooms": 1,
                "parkingSpaces": 2,
                "constructionSize": 120,
                "lotSize": 90,
                "gardenSize": 0,
                "ageType": "YearBuilt",
                "yearBuilt": 2018,
                "levels": 2,
                "condition": "Good",
                "country": "México",
                "state": "Nuevo León",
                "municipality": "Juárez",
                "settlement": "Residencial Punta Esmeralda",
                "postalCode": "67257",
                "pictureUrls": [
"https://s3.amazonaws.com/nocnok-img/pp-a954fc88541aeb99a1a4c2fc99999l.webp",
"https://s3.amazonaws.com/nocnok-img/pp-7ac8cc6aa46d7ba277bd928c99999l.webp",
"https://s3.amazonaws.com/nocnok-img/pp-ddebbef134a85bcfb0a10c0c99999l.webp"
                ],
                "videoUrl": "",
                "virtualTourUrl": "",
                "features": [],
                "statusDate": "2026-03-03T00:00:00",
                "createdAt": "2026-03-03T11:02:01.873",
                "lastUpdatedAt": "2026-03-03T11:02:11.697"
            }
        ]
    }
}
```

### 

## **2.2 Consulta de una propiedad** {#2.2-consulta-de-una-propiedad}

Devuelve el detalle de una propiedad por su código.

| GET | v1/sites/properties/{code} |
| :---: | :---- |

### **Parámetros de Ruta** {#parámetros-de-ruta}

| Parámetro | Tipo | Descripción |
| ----- | ----- | ----- |
| code | *string* | Código de la propiedad.  |

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)-1}

Objecto propiedad. (Response):

```json
{
    "success": true,
    "statusCode": 200,
    "data": {
		"code": "NN-XYZ999",
		"title": "Casa en Venta en Residencial Punta Esmeralda, Juárez, Nuevo León",
		"description": "Casa de 2 plantas en fraccionamiento cerrado y con excelente ubicación a 2 cuadras de la caseta de vigilancia...",
		"category": "Habitational",
		"type": "House",
		"subtype": "StandAlone",
		"currencyCode": "MXN",
		"isSale": true,
		"salePrice": 2790000.0,
		"salePriceText": "2,790,000 MXN",
		"salePriceType": "Total",
		"isRent": false,
		"isLodging": false,
		"isForeclosure": false,
		"maintenanceFee": 0.0,
		"maintenanceFeeText": "",
		"bedrooms": 3,
		"bathrooms": 3,
		"fullBathrooms": 2,
		"halfBathrooms": 1,
		"parkingSpaces": 2,
		"constructionSize": 120,
		"lotSize": 90,
		"gardenSize": 0,
		"ageType": "YearBuilt",
		"yearBuilt": 2018,
		"levels": 2,
		"condition": "Good",
		"country": "México",
		"state": "Nuevo León",
		"municipality": "Juárez",
		"settlement": "Residencial Punta Esmeralda",
		"postalCode": "67257",
		"pictureUrls": [
"https://s3.amazonaws.com/nocnok-img/pp-954fc88541aeb99a1a4c2fc99999l.webp",
"https://s3.amazonaws.com/nocnok-img/pp-ac8cc6aa46d7ba277bd928c99999l.webp",
"https://s3.amazonaws.com/nocnok-img/pp-debbef134a85bcfb0a10c0c99999l.webp"
		],
		"videoUrl": "",
		"virtualTourUrl": "",
		"features": [],
		"statusDate": "2026-03-03T00:00:00",
		"createdAt": "2026-03-03T11:02:01.873",
		"lastUpdatedAt": "2026-03-03T11:02:11.697"
    }
}
```

## **2.3 Listar Propiedades** {#2.3-listar-propiedades}

Devuelve una lista de propiedades.

| POST | /v1/sites/properties/list |
| :---: | :---- |

### **Cuerpo de la petición (JSON)** {#cuerpo-de-la-petición-(json)-1}

```json
{
    "codes": ["NN-GWA685","NN-GWA545"]
}
```

### 

| Parámetro | Tipo | Descripción |
| ----- | ----- | ----- |
| codes | *Array de string* | Arreglo de códigos de propiedad. |

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)-2}

Arreglo de objetos propiedad. (Response):

```json
{
    "success": true,
    "statusCode": 200,
    "data": [
        {
                "code": "NN-XYZ999",
                "title": "Casa en Venta en Residencial Punta Esmeralda, Juárez, Nuevo León",
                "description": "Casa de 2 plantas en fraccionamiento cerrado y con excelente ubicación a 2 cuadras de la caseta de vigilancia...",
                "category": "Habitational",
                "type": "House",
                "subtype": "StandAlone",
                "currencyCode": "MXN",
                "isSale": true,
                "salePrice": 2790000.0,
                "salePriceText": "2,790,000 MXN",
                "salePriceType": "Total",
                "isRent": false,
                "isLodging": false,
                "isForeclosure": false,
                "maintenanceFee": 0.0,
                "maintenanceFeeText": "",
                "bedrooms": 3,
                "bathrooms": 3,
                "fullBathrooms": 2,
                "halfBathrooms": 1,
                "parkingSpaces": 2,
                "constructionSize": 120,
                "lotSize": 90,
                "gardenSize": 0,
                "ageType": "YearBuilt",
                "yearBuilt": 2018,
                "levels": 2,
                "condition": "Good",
                "country": "México",
                "state": "Nuevo León",
                "municipality": "Juárez",
                "settlement": "Residencial Punta Esmeralda",
                "postalCode": "67257",
                "pictureUrls": [
"https://s3.amazonaws.com/nocnok-img/pp-a954fc88541aeb99a1a4c2fc99999l.webp",
"https://s3.amazonaws.com/nocnok-img/pp-7ac8cc6aa46d7ba277bd928c99999l.webp",
"https://s3.amazonaws.com/nocnok-img/pp-ddebbef134a85bcfb0a10c0c99999l.webp"
                ],
                "videoUrl": "",
                "virtualTourUrl": "",
                "features": [],
                "statusDate": "2026-03-03T00:00:00",
                "createdAt": "2026-03-03T11:02:01.873",
                "lastUpdatedAt": "2026-03-03T11:02:11.697"
        }
    ]
}

```

### 

## **2.4 Listar amenidades disponibles** {#2.4-listar-amenidades-disponibles}

Devuelve una lista de amenidades disponibles en el sistema.

| GET | /v1/sites/properties/features |
| :---: | :---- |

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)-3}

Objeto de tipo grupo de amenidades. (Response):

```json
{
    "success": true,
    "statusCode": 200,
    "data": [
        {
            "id": "Exterior",
            "name": "Características Exterior",
            "features": [
                {
                    "id": "GameArea",
                    "name": "Área de juego",
                    "isPinned": true
                },
                {
                    "id": "PadelCourt",
                    "name": "Cancha de pádel",
                    "isPinned": true
                }
            ]
        },
        {
            "id": "Interior",
            "name": "Características Interior",
            "features": [
                {
                    "id": "Library",
                    "name": "Biblioteca",
                    "isPinned": false
                },
                {
                    "id": "StorageRoom",
                    "name": "Bodega",
                    "isPinned": true
                }
            ]
        }
    ]
}
```

## **2.5 Buscar ubicaciones** {#2.5-buscar-ubicaciones}

Devuelve una lista de ubicaciones de las propiedades que coinciden con el texto proporcionado.

| GET | /v1/sites/properties/locations/search |
| :---: | :---- |

### **Parámetros de la URL (JSON)** {#parámetros-de-la-url-(json)}

| Parámetro | Tipo | Descripción |
| ----- | ----- | ----- |
| q | *string* | Texto parcial de la ubicación buscada. Ejemplo: q=test |

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)-4}

Arreglo de strings. (Response):

```json
{
    "success": true,
    "statusCode": 200,
    "data": [
        "Cumbres San Patricio, García, Nuevo León",
        "San Patricio, San Pedro Garza García, Nuevo León"
    ]
}
```

## **2.6 Listar operaciones disponibles** {#2.6-listar-operaciones-disponibles}

Devuelve una lista de operaciones disponibles de las propiedades.

| GET | /v1/sites/properties/operations |
| :---: | :---- |

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)-5}

Arreglo de objetos de tipo operación. (Response):

```json
{
    "success": true,
    "statusCode": 200,
    "data": [
        {
            "id": "Sale",
            "name": "Venta",
            "count": 1353
        },
        {
            "id": "Rent",
            "name": "Renta",
            "count": 516
        },
        {
            "id": "Lodging",
            "name": "Alojamiento",
            "count": 0
        },
        {
            "id": "Foreclosure",
            "name": "Remate",
            "count": 0
        }
    ]
}
```

## **2.7 Contactar agente** {#2.7-contactar-agente}

Manda un mensaje de contacto al agente que representa una propiedad.

| POST | /v1/sites/contacts/agents |
| :---: | :---- |

### **Esquema (JSON)** {#esquema-(json)}

Un objeto tipo Mensaje de Contacto (Request):

```json
{
    "propertyCode": "NN-ABC123",
    "client": {
        "name": "Nombre Cliente",
        "email": "address@domain.com",
        "phone": "8183095000",
        "message": "Me interesa esta propiedad."
    },
    "utms": {
        "source": "Source",
        "medium": "Medium",
        "campaign": "Campaign",
        "content": "Content",
        "term": "Term"
    }
}

```

### **Respuesta de la petición (JSON)** {#respuesta-de-la-petición-(json)-6}

Ok

# **3\. Modelos de Datos**  {#3.-modelos-de-datos}

### 

## **3.1 Objeto Propiedad** {#3.1-objeto-propiedad}

| Nombre de Campo | Tipo | Notas |
| :---- | :---- | :---- |
| id | *integer* | Id único del inmueble. |
| code | *string* | Clave del inmueble. |
| internalCode | *string* | Clave interna del inmueble (definida por el usuario). |
| title | *string* | Título del inmueble. |
| description | *string* | Descripción del inmueble. |
| category | *string* | Habitational → Uso habitacional Commercial → Uso comercial Industrial → Uso industrial |
| type | *string* | House → Casa Apartment → Departamento Land → Terreno Ranch → Finca/Rancho CountryHouse → Quinta Warehouse → Bodega Shop → Local MedicalOffice → Consultorio Office → Oficina Building → Edificio Hotel → Hotel IndustrialWarehouse → Nave industrial |
| subtype | *string* | None → Sin subcategoría StandAlone → Sola (Casa) Condominium → Condominio (Casa) GatedCommunity → Fraccionamiento (Casa) Guest → Recreativa (Finca/Rancho) Farming → Producción Agrícola (Finca/Rancho) LiveStock → Producción Ganadera (Finca/Rancho) Forestry → Producción Forestal (Finca/Rancho) FreeStanding → Libre (Local) ComercialPlaza → Plaza Comercial Horizontal (Local) ShoppingMall → Centro Comercial Vertical (Local) CommercialAvenue → Avenida Comercial (Local) ClassAPlus → A+ Inteligente (Edificio) ClassA → A Moderno (Edificio) ClassB → B No Moderno (Edificio) ClassC → C Antiguo (Edificio) |
| currencyCode | *string* | MXN → Peso mexicano USD → Dólar estadounidense |
| isSale | *boolean* | Indicador de operación de Venta. |
| salePrice | *integer* | Precio de venta. |
| salePriceText | *string* | Precio de venta en texto. |
| salePriceType | *string* | Tipo de precio de venta.  Total → El precio refleja la totalidad del inmueble |
| isRent | *boolean* | Indicador de operación de Renta. |
| rentPrice | *integer* | Precio de renta. |
| rentPriceText | *string* | Precio de renta en texto. |
| rentPriceType | *string* | Tipo de precio de renta.  Total → El precio refleja la totalidad del inmueble |
| isLodging | *boolean* | Indicador de operación de Alojamiento. |
| lodgingPrice | *integer* | Precio de alojamiento. |
| lodgingPriceText | *string* | Precio de alojamiento en texto. |
| lodgingPeriod | *string* | Periodo de alojamiento: Day → Por día |
| lodgingMinStay | *integer* | Mínima estadía (número de días). |
| lodgingCapacity | *integer* | Capacidad máxima de ocupantes. |
| isForeclosure | *boolean* | Indicador de operación de Remate. |
| foreclosurePrice | *integer* | Precio de remate. |
| foreclosurePriceText | *string* | Precio de remate en texto. |
| maintenanceFee | *double* | Cuota de mantenimiento. |
| maintenanceFeeText | *string* | Cuota de mantenimiento en texto. |
| bedrooms | *integer* | Número de habitaciones. |
| bathrooms | *integer* | Número de baños totales (completos \+ medios). |
| fullBathrooms | *integer* | Número de baños completos. |
| halfBathrooms | *integer* | Número de medios baños. |
| parkingSpaces | *integer* | Número de estacionamientos. |
| constructionSize | *double* | Metros cuadrados de construcción. |
| lotSize | *double* | Metros cuadrados de terreno. |
| gardenSize | *double* | Metros cuadrados de jardín. |
| ageType | *string* | Tipo de antigüedad.  yearBuilt → Año de construcción |
| yearBuilt | *integer* | Año de construcción. |
| levels | *integer* | Número de plantas. |
| condition | *string* | New → Nuevo Good → Bueno Average → Regular Poor → Malo |
| keyAvailability | *string* | InProperty → En la propiedad InOffice → En oficina Appointment → Con cita |
| jurisdictionalStatus | *string* | MortgageFree → Libre de gravamen Regularization → En regularización Foreclosure → En remate |
| country | *string* | País. |
| state | *string* | Estado. |
| municipality | *string* | Municipio/Alcaldía. |
| settlement | *string* | Asentamiento/Colonia. |
| zone | *string* | Zona. |
| postalCode | *string* | Código postal. |
| streetName | *string* | Calle. |
| exteriorNumber | *string* | Número exterior. |
| interiorNumber | *string* | Número interior. |
| showStreet | *boolean* | Indicador de mostrar calle y número. |
| geolocation | *object* | Objeto de geolocalización. Ver detalle abajo. |
| showGeolocation | *boolean* | Indicador de mostrar geolocalización. |
| videoUrl | *string* | URL de video. |
| virtualTourUrl | *string* | URL de tour virtual. |
| pictureUrls | *\[string\]* | Arreglo de URLs de fotos. |
| features | *\[string\]* | Arreglo de amenidades: AirConditioner → Aire acondicionado Balcony → Balcón Ballroom → Salón de fiestas BeachFront → Frente a la playa CCTV → Circuito cerrado de TV Chimney → Chimenea Cistern → Cisterna ClosedAreaMall → Área comercial cerrada ClubHouse → Casa club CoveredParking → Estacionamiento techado Crane → Grúa DisabledAccess → Acceso para discapacitados DoorMan → Portero Elevator → Elevador EquippedKitchen → Cocina equipada EvaporativeCooler → Aire lavado ExerciseRoom → Sala de ejercicio Furnished → Amueblada GameArea → Área de juego Garage → Garage Garden → Jardín GatedCommunity → Privada/Fraccionamiento Grill → Asador GroundFloorBedroom → Recámara en planta baja Heater → Calefacción HydroPneumaticSystem → Sistema hidroneumático IndustrialPark → Parque industrial IntegralKitchen → Cocina integral Internet → Internet IrrigationSystem → Sistema de irrigación IsolatedRoof → Techo aislado Jacuzzi → Jacuzzi LaserLeveledFloor → Piso alineado con láser LaundryRoom → Lavandería Library → Biblioteca MaidRoom → Cuarto de servicio ManeuveringArea → Área de maniobras MetalicGate → Portón metálico MetalSheetRoof → Techo de lámina MovieTheater → Salón de cine NaturalGas → Gas natural NoPetsAllowed → No se permiten mascotas NoSmokingAllowed → No fumar OpenAreaMall → Área comercial abierta PadelCourt → Cancha de pádel Patio → Patio PetsAllowed → Se permiten mascotas Pool → Alberca PowerPlant → Planta de luz Ramp → Rampa RecreationRoom → Cuarto de recreación ReinforcedFloor → Piso reforzado RoofGarden → Roof garden Sauna → Sauna SeaView → Vista al mar SecuritySystem → Sistema de seguridad SeniorAccessibility → Accesibilidad para adultos mayores SmokingAllowed → Se permite fumar SolarPanels → Paneles solares Spa → Spa StorageRoom → Bodega StudyRoom → Estudio Telephone → Teléfono TennisCourt → Cancha de tenis Terrace → Terraza ToyLibrary → Ludoteca TrainAccess → Acceso a tren Transformer → Transformador TruckAccess → Acceso a tráilers TVRoom → Cuarto de TV Vigilance → Vigilancia WaterFront → Frente al agua WaterView → Vista al agua WeightScale → Báscula |
| status | *string* | Published → Publicado |
| statusDate | *string* | Fecha del estatus (ISO 8601). |
| statusDays | *integer* | Días que lleva en el estatus actual. |
| isExclusive | *boolean* | Indicador de exclusividad. |
| createdAt | *string* | Fecha de creación (ISO 8601). |
| lastUpdatedAt | *string* | Fecha de última actualización (ISO 8601). |

### 

## **3.2 Objeto Geolocalización** {#3.2-objeto-geolocalización}

| Nombre de Campo | Tipo | Notas |
| :---- | :---- | :---- |
| lat | *number* | Latitud geográfica. |
| lon | *number* | Longitud geográfica. |

## **3.3 Objeto Grupo de Amenidades** {#3.3-objeto-grupo-de-amenidades}

| Nombre de Campo | Tipo | Notas |
| :---- | :---- | :---- |
| id | *string* | Identificador del grupo. |
| name | *string* | Nombre del Grupo. |
| features | *Array of objects* | Arreglo de objetos tipo Amenidad |

## **3.4 Objeto Amenidad** {#3.4-objeto-amenidad}

| Nombre de Campo | Tipo | Notas |
| :---- | :---- | :---- |
| id | *string* | Identificador de la amenidad. |
| name | *string* | Nombre de la amenidad. |
| isPinned | *boolean* | Indicador de amenidad más utilizada. |

## **3.5 Objeto Operación** {#3.5-objeto-operación}

| Nombre de Campo | Tipo | Notas |
| :---- | :---- | :---- |
| id | *string* | Identificador de la operación. |
| name | *string* | Nombre de la operación. |
| count | *integer* | Contador de propiedades con el tipo de operación. |

# **4\. Soporte**  {#4.-soporte}

## **Contacto de Soporte** {#contacto-de-soporte}

* **Correo de Soporte:** [developers@nocnok.com](mailto:developers@nocnok.com) 

[image1]: <data:image/png;base64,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>