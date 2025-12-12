import React, { useState, useEffect } from 'react'

const CarCalculator = () => {
  const [mode, setMode] = useState('package') // 'package' или 'individual'
  const [brands, setBrands] = useState([])
  const [models, setModels] = useState([])
  const [packages, setPackages] = useState([])
  const [films, setFilms] = useState([])
  const [parts, setParts] = useState([])
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [selectedPackage, setSelectedPackage] = useState('')
  const [selectedFilm, setSelectedFilm] = useState('')
  const [selectedParts, setSelectedParts] = useState({}) // {partId: quantity}
  const [result, setResult] = useState(null)
  const [calculationDetails, setCalculationDetails] = useState(null)
  const [loading, setLoading] = useState({
    brands: false,
    models: false,
    packages: false,
    films: false,
    parts: false,
    calculate: false
  })
  const [error, setError] = useState(null)
  const [viewMode, setViewMode] = useState('structured') // 'structured' или 'raw'

  const API_BASE = 'https://fcalc.ne.dc63.ru/api/v1/front'

  // Заголовки для авторизации
  const headers = {
    'X-Api-Key': '11223344',
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }

  // Общая функция для выполнения запросов
  const fetchData = async (url, method = 'GET', body = null) => {
    const options = {
      method,
      headers
    }

    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(body)
    }

    try {
      const response = await fetch(url, options)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      throw new Error(`Ошибка запроса: ${err.message}`)
    }
  }

  // Вспомогательная функция для извлечения данных из ответа API
  const extractData = (response) => {
    if (response && typeof response === 'object' && 'data' in response) {
      return response.data
    }
    return response
  }

  // Загрузка брендов
  useEffect(() => {
    const loadBrands = async () => {
      setLoading((prev) => ({ ...prev, brands: true }))
      try {
        const response = await fetchData(`${API_BASE}/brands`)
        const brandsData = extractData(response)
        setBrands(Array.isArray(brandsData) ? brandsData : [])
      } catch (err) {
        setError(`Ошибка загрузки брендов: ${err.message}`)
        setBrands([])
      } finally {
        setLoading((prev) => ({ ...prev, brands: false }))
      }
    }

    loadBrands()
  }, [])

  // Загрузка пакетов
  useEffect(() => {
    const loadPackages = async () => {
      setLoading((prev) => ({ ...prev, packages: true }))
      try {
        const response = await fetchData(`${API_BASE}/package`)
        const packagesData = extractData(response)
        setPackages(Array.isArray(packagesData) ? packagesData : [])
      } catch (err) {
        setError(`Ошибка загрузки пакетов: ${err.message}`)
        setPackages([])
      } finally {
        setLoading((prev) => ({ ...prev, packages: false }))
      }
    }

    loadPackages()
  }, [])

  // Загрузка пленок
  useEffect(() => {
    const loadFilms = async () => {
      setLoading((prev) => ({ ...prev, films: true }))
      try {
        const response = await fetchData(`${API_BASE}/film`)
        const filmsData = extractData(response)
        setFilms(Array.isArray(filmsData) ? filmsData : [])
      } catch (err) {
        setError(`Ошибка загрузки пленок: ${err.message}`)
        setFilms([])
      } finally {
        setLoading((prev) => ({ ...prev, films: false }))
      }
    }

    loadFilms()
  }, [])

  // Загрузка частей автомобиля
  useEffect(() => {
    const loadParts = async () => {
      setLoading((prev) => ({ ...prev, parts: true }))
      try {
        const response = await fetchData(`${API_BASE}/part`)
        const partsData = extractData(response)
        setParts(Array.isArray(partsData) ? partsData : [])
      } catch (err) {
        setError(`Ошибка загрузки частей: ${err.message}`)
        setParts([])
      } finally {
        setLoading((prev) => ({ ...prev, parts: false }))
      }
    }

    loadParts()
  }, [])

  // Загрузка моделей при выборе бренда
  useEffect(() => {
    const loadModels = async () => {
      if (selectedBrand) {
        setLoading((prev) => ({ ...prev, models: true }))
        try {
          const response = await fetchData(
            `${API_BASE}/models?brand_id=${selectedBrand}`
          )
          const modelsData = extractData(response)
          setModels(Array.isArray(modelsData) ? modelsData : [])
        } catch (err) {
          setError(`Ошибка загрузки моделей: ${err.message}`)
          setModels([])
        } finally {
          setLoading((prev) => ({ ...prev, models: false }))
        }
      } else {
        setModels([])
        setSelectedModel('')
      }
    }

    loadModels()
  }, [selectedBrand])

  // Расчет при изменении всех значений
  useEffect(() => {
    const calculateResult = async () => {
      // Для пакетного режима нужны все три значения
      if (
        mode === 'package' &&
        selectedModel &&
        selectedPackage &&
        selectedFilm
      ) {
        setLoading((prev) => ({ ...prev, calculate: true }))
        setError(null)
        setCalculationDetails(null)

        try {
          const response = await fetchData(`${API_BASE}/calculate`, 'POST', {
            model_id: parseInt(selectedModel),
            package_id: parseInt(selectedPackage),
            film_id: parseInt(selectedFilm)
          })

          setResult(response)
          // Пытаемся извлечь структурированные данные из ответа
          if (response && response.data) {
            setCalculationDetails(response.data)
          }
        } catch (err) {
          setError(`Ошибка расчета: ${err.message}`)
          setResult(null)
          setCalculationDetails(null)
        } finally {
          setLoading((prev) => ({ ...prev, calculate: false }))
        }
      }
      // Для индивидуального режима нужны модель, пленка и хотя бы одна часть
      else if (
        mode === 'individual' &&
        selectedModel &&
        selectedFilm &&
        Object.keys(selectedParts).length > 0
      ) {
        setLoading((prev) => ({ ...prev, calculate: true }))
        setError(null)
        setCalculationDetails(null)

        try {
          // Преобразуем selectedParts в массив объектов для API
          const partsRequested = Object.entries(selectedParts)
            .filter(([_, quantity]) => quantity > 0) // Только выбранные части
            .map(([partId, quantity]) => ({
              part_id: parseInt(partId),
              quantity: parseInt(quantity)
            }))

          const response = await fetchData(
            `${API_BASE}/calculate_individual`,
            'POST',
            {
              model_id: parseInt(selectedModel),
              film_id: parseInt(selectedFilm),
              parts_requested: partsRequested
            }
          )

          setResult(response)
          // Извлекаем структурированные данные из ответа
          if (response && response.data) {
            setCalculationDetails(response.data)
          }
        } catch (err) {
          setError(`Ошибка расчета: ${err.message}`)
          setResult(null)
          setCalculationDetails(null)
        } finally {
          setLoading((prev) => ({ ...prev, calculate: false }))
        }
      }
    }

    calculateResult()
  }, [selectedModel, selectedPackage, selectedFilm, selectedParts, mode])

  const handleBrandChange = (e) => {
    setSelectedBrand(e.target.value)
    setSelectedModel('')
    setResult(null)
    setCalculationDetails(null)
  }

  const handleModelChange = (e) => {
    setSelectedModel(e.target.value)
  }

  const handlePackageChange = (e) => {
    setSelectedPackage(e.target.value)
  }

  const handleFilmChange = (e) => {
    setSelectedFilm(e.target.value)
  }

  const handlePartQuantityChange = (partId, quantity) => {
    setSelectedParts((prev) => {
      const newSelectedParts = { ...prev }

      if (quantity > 0) {
        newSelectedParts[partId] = quantity
      } else {
        delete newSelectedParts[partId]
      }

      return newSelectedParts
    })
  }

  const handleModeChange = (newMode) => {
    setMode(newMode)
    setResult(null)
    setCalculationDetails(null)
    setSelectedPackage('')
    setSelectedParts({})
  }

  const clearAll = () => {
    setSelectedBrand('')
    setSelectedModel('')
    setSelectedPackage('')
    setSelectedFilm('')
    setSelectedParts({})
    setResult(null)
    setCalculationDetails(null)
    setError(null)
  }

  // Определяем общее состояние загрузки
  const isLoading =
    loading.brands ||
    loading.models ||
    loading.packages ||
    loading.films ||
    loading.parts ||
    loading.calculate

  // Функция для проверки возможности расчета
  const canCalculate = () => {
    if (selectedModel && selectedFilm) {
      if (mode === 'package') {
        return selectedPackage
      } else if (mode === 'individual') {
        return Object.keys(selectedParts).length > 0
      }
    }
    return false
  }

  // Функция для форматирования чисел с разделителями
  const formatNumber = (num) => {
    if (!num && num !== 0) return '0'
    return Number(num).toLocaleString('ru-RU')
  }

  // Компонент для отображения структурированных результатов
  const StructuredResult = ({ data }) => {
    if (!data) return null

    const { request_array, details_array, calculation_array } = data

    // Вычисляем общую сумму для проверки
    const totalFromDetails = details_array.reduce(
      (sum, item) => sum + (item.total_cost || 0),
      0
    )

    return (
      <div style={{ marginTop: '20px' }}>
        <h2
          style={{
            color: '#333',
            marginBottom: '20px',
            borderBottom: '2px solid #007bff',
            paddingBottom: '10px'
          }}
        >
          Детализированный расчет
        </h2>

        {/* Информация о запросе */}
        <div
          style={{
            marginBottom: '25px',
            padding: '15px',
            backgroundColor: '#e7f3ff',
            borderRadius: '8px',
            border: '1px solid #b8daff'
          }}
        >
          <h3 style={{ margin: '0 0 10px 0', color: '#004085' }}>
            Информация о запросе
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '10px'
            }}
          >
            <div>
              <strong>Бренд:</strong> {request_array.brand}
            </div>
            <div>
              <strong>Модель:</strong> {request_array.model}
            </div>
            <div>
              <strong>Класс модели:</strong> {request_array.model_class}
            </div>
            <div>
              <strong>Пленка:</strong> {request_array.film}
            </div>
            <div>
              <strong>Коэффициент геометрии:</strong>{' '}
              {request_array.model_geometry_coefficient}
            </div>
          </div>
        </div>

        {/* Детали по частям */}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#004085' }}>
            Детализация по частям
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                backgroundColor: 'white',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 0 10px rgba(0,0,0,0.1)'
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#007bff', color: 'white' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Часть</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>
                    Кол-во
                  </th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>
                    Площадь (м²)
                  </th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>
                    Наценка %
                  </th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>
                    Стоимость пленки (руб.)
                  </th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>
                    Стоимость работы (руб.)
                  </th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>
                    Итого (руб.)
                  </th>
                </tr>
              </thead>
              <tbody>
                {details_array.map((item, index) => (
                  <tr
                    key={index}
                    style={{
                      borderBottom: '1px solid #dee2e6',
                      backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white'
                    }}
                  >
                    <td style={{ padding: '12px' }}>{item.part_name}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      {item.quantity || 1}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {formatNumber(item.square)}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {item.markup_percentage
                        ? `${item.markup_percentage}%`
                        : '-'}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {formatNumber(item.film_cost)}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {formatNumber(item.labor_cost)}
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        fontWeight: 'bold'
                      }}
                    >
                      {formatNumber(item.total_cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Итоговый расчет */}
        <div
          style={{
            marginBottom: '25px',
            padding: '20px',
            backgroundColor: '#d4edda',
            borderRadius: '8px',
            border: '1px solid #c3e6cb'
          }}
        >
          <h3 style={{ margin: '0 0 15px 0', color: '#155724' }}>
            Итоговый расчет
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '15px',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                padding: '15px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #c3e6cb'
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: '#6c757d',
                  marginBottom: '5px'
                }}
              >
                Стоимость материалов
              </div>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#28a745'
                }}
              >
                {formatNumber(calculation_array.cost_material)}{' '}
                {calculation_array.currency}
              </div>
            </div>
            <div
              style={{
                padding: '15px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #c3e6cb'
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: '#6c757d',
                  marginBottom: '5px'
                }}
              >
                Стоимость работы
              </div>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#007bff'
                }}
              >
                {formatNumber(calculation_array.cost_labor)}{' '}
                {calculation_array.currency}
              </div>
            </div>
            <div
              style={{
                padding: '15px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '2px solid #28a745'
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: '#6c757d',
                  marginBottom: '5px'
                }}
              >
                Общая стоимость
              </div>
              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 'bold',
                  color: '#155724'
                }}
              >
                {formatNumber(calculation_array.total_cost)}{' '}
                {calculation_array.currency}
              </div>
            </div>
          </div>

          {/* Проверка расчета */}
          {Math.abs(totalFromDetails - calculation_array.total_cost) > 1 && (
            <div
              style={{
                marginTop: '15px',
                padding: '10px',
                backgroundColor: '#fff3cd',
                borderRadius: '4px',
                border: '1px solid #ffeaa7',
                fontSize: '14px',
                color: '#856404'
              }}
            >
              <strong>Примечание:</strong> Сумма по детализации (
              {formatNumber(totalFromDetails)} руб.) не совпадает с итоговой
              суммой ({formatNumber(calculation_array.total_cost)} руб.).
              Возможно, применяются дополнительные коэффициенты или скидки.
            </div>
          )}
        </div>
      </div>
    )
  }

  // Компонент для отображения сырых JSON данных
  const RawResult = ({ data }) => {
    if (!data) return null

    return (
      <div style={{ marginTop: '20px' }}>
        <h2 style={{ color: '#333', marginBottom: '15px' }}>
          Результат расчета (JSON)
        </h2>
        <div
          style={{
            backgroundColor: 'white',
            padding: '15px',
            borderRadius: '4px',
            overflowX: 'auto',
            border: '1px solid #dee2e6'
          }}
        >
          <pre
            style={{
              margin: 0,
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              fontFamily: 'monospace',
              fontSize: '14px'
            }}
          >
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        padding: '20px',
        maxWidth: '1200px',
        margin: '0 auto',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <h1 style={{ color: '#999', marginBottom: '30px' }}>
        Калькулятор оклейки автомобиля
      </h1>

      {error && (
        <div
          style={{
            color: '#d32f2f',
            backgroundColor: '#ffebee',
            padding: '10px',
            borderRadius: '4px',
            marginBottom: '20px',
            border: '1px solid #ef9a9a'
          }}
        >
          <strong>Ошибка:</strong> {error}
          <button
            onClick={() => setError(null)}
            style={{
              marginLeft: '10px',
              background: 'none',
              border: 'none',
              color: '#666',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div
        style={{
          marginBottom: '30px',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
      >
        <div style={{ marginBottom: '15px' }}>
          <label style={{ fontWeight: 'bold', marginRight: '15px' }}>
            Режим расчета:
          </label>
          <label style={{ marginRight: '15px' }}>
            <input
              type='radio'
              value='package'
              checked={mode === 'package'}
              onChange={() => handleModeChange('package')}
              style={{ marginRight: '5px' }}
              disabled={isLoading}
            />
            Пакет услуг
          </label>
          <label>
            <input
              type='radio'
              value='individual'
              checked={mode === 'individual'}
              onChange={() => handleModeChange('individual')}
              style={{ marginRight: '5px' }}
              disabled={isLoading}
            />
            Индивидуальный выбор частей
          </label>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '20px'
          }}
        >
          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: 'bold'
              }}
            >
              Производитель
            </label>
            <select
              value={selectedBrand}
              onChange={handleBrandChange}
              disabled={isLoading || brands.length === 0}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontSize: '16px'
              }}
            >
              <option value=''>
                {loading.brands
                  ? 'Загрузка брендов...'
                  : 'Выберите производителя'}
              </option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
            {loading.brands && (
              <div
                style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}
              >
                Загрузка...
              </div>
            )}
          </div>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: 'bold'
              }}
            >
              Модель
            </label>
            <select
              value={selectedModel}
              onChange={handleModelChange}
              disabled={!selectedBrand || isLoading || models.length === 0}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontSize: '16px',
                backgroundColor: !selectedBrand ? '#f5f5f5' : 'white'
              }}
            >
              <option value=''>
                {!selectedBrand
                  ? 'Сначала выберите производителя'
                  : loading.models
                  ? 'Загрузка моделей...'
                  : models.length === 0
                  ? 'Нет доступных моделей'
                  : 'Выберите модель'}
              </option>
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
            {loading.models && (
              <div
                style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}
              >
                Загрузка...
              </div>
            )}
          </div>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: 'bold'
              }}
            >
              Тип пленки
            </label>
            <select
              value={selectedFilm}
              onChange={handleFilmChange}
              disabled={isLoading || films.length === 0}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontSize: '16px'
              }}
            >
              <option value=''>
                {loading.films ? 'Загрузка пленок...' : 'Выберите пленку'}
              </option>
              {films.map((film) => (
                <option key={film.id} value={film.id}>
                  {film.name} ({film.country}, {film.cost_per_sqm} руб./м²)
                </option>
              ))}
            </select>
            {loading.films && (
              <div
                style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}
              >
                Загрузка...
              </div>
            )}
          </div>

          {mode === 'package' && (
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: '5px',
                  fontWeight: 'bold'
                }}
              >
                Пакет услуг
              </label>
              <select
                value={selectedPackage}
                onChange={handlePackageChange}
                disabled={isLoading || packages.length === 0}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  fontSize: '16px'
                }}
              >
                <option value=''>
                  {loading.packages ? 'Загрузка пакетов...' : 'Выберите пакет'}
                </option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name}
                  </option>
                ))}
              </select>
              {loading.packages && (
                <div
                  style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}
                >
                  Загрузка...
                </div>
              )}
            </div>
          )}
        </div>

        {mode === 'individual' && (
          <div style={{ marginTop: '20px' }}>
            <h3 style={{ marginBottom: '15px', color: '#333' }}>
              Выбор частей автомобиля
            </h3>
            {loading.parts ? (
              <div style={{ padding: '20px', textAlign: 'center' }}>
                Загрузка частей...
              </div>
            ) : parts.length > 0 ? (
              <div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '15px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    padding: '10px',
                    border: '1px solid #eee',
                    borderRadius: '4px',
                    marginBottom: '15px'
                  }}
                >
                  {parts.map((part) => (
                    <div
                      key={part.id}
                      style={{
                        padding: '15px',
                        border: selectedParts[part.id]
                          ? '2px solid #28a745'
                          : '1px solid #ddd',
                        borderRadius: '6px',
                        backgroundColor: selectedParts[part.id]
                          ? '#f8fff9'
                          : 'white',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          fontSize: '16px'
                        }}
                      >
                        {part.name}
                      </div>
                      {part.description && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: '#666',
                            marginBottom: '10px'
                          }}
                        >
                          {part.description}
                        </div>
                      )}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <button
                          onClick={() =>
                            handlePartQuantityChange(
                              part.id,
                              Math.max(0, (selectedParts[part.id] || 0) - 1)
                            )
                          }
                          disabled={!selectedParts[part.id]}
                          style={{
                            padding: '8px 12px',
                            backgroundColor: !selectedParts[part.id]
                              ? '#e9ecef'
                              : '#6c757d',
                            color: !selectedParts[part.id]
                              ? '#adb5bd'
                              : 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: !selectedParts[part.id]
                              ? 'not-allowed'
                              : 'pointer',
                            fontSize: '16px',
                            width: '40px'
                          }}
                        >
                          -
                        </button>
                        <div style={{ textAlign: 'center', minWidth: '60px' }}>
                          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                            {selectedParts[part.id] || 0}
                          </div>
                          <div style={{ fontSize: '11px', color: '#666' }}>
                            шт.
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            handlePartQuantityChange(
                              part.id,
                              (selectedParts[part.id] || 0) + 1
                            )
                          }
                          style={{
                            padding: '8px 12px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '16px',
                            width: '40px'
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {Object.keys(selectedParts).length > 0 && (
                  <div
                    style={{
                      marginTop: '15px',
                      padding: '15px',
                      backgroundColor: '#f0f8ff',
                      borderRadius: '6px',
                      border: '1px solid #cce5ff'
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 'bold',
                        marginBottom: '10px',
                        color: '#004085'
                      }}
                    >
                      Выбрано частей: {Object.keys(selectedParts).length}
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '10px'
                      }}
                    >
                      {Object.entries(selectedParts).map(
                        ([partId, quantity]) => {
                          const part = parts.find((p) => p.id == partId)
                          return part ? (
                            <div
                              key={partId}
                              style={{
                                padding: '8px 12px',
                                backgroundColor: 'white',
                                borderRadius: '4px',
                                border: '1px solid #dee2e6',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span>{part.name}</span>
                              <span
                                style={{
                                  backgroundColor: '#007bff',
                                  color: 'white',
                                  borderRadius: '12px',
                                  padding: '2px 10px',
                                  fontSize: '14px',
                                  fontWeight: 'bold'
                                }}
                              >
                                {quantity} шт.
                              </span>
                            </div>
                          ) : null
                        }
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  padding: '20px',
                  textAlign: 'center',
                  color: '#666',
                  fontStyle: 'italic',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '4px'
                }}
              >
                Нет доступных частей для выбора
              </div>
            )}
          </div>
        )}
      </div>

      <div
        style={{
          marginBottom: '20px',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={clearAll}
            disabled={isLoading}
            style={{
              padding: '10px 20px',
              backgroundColor: isLoading ? '#ccc' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Сбросить все
          </button>

          {loading.calculate && (
            <div
              style={{
                padding: '10px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <div
                style={{
                  width: '20px',
                  height: '20px',
                  border: '3px solid #f3f3f3',
                  borderTop: '3px solid #3498db',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}
              ></div>
              <span>Расчет...</span>
            </div>
          )}
        </div>

        {canCalculate() && !loading.calculate && (
          <div
            style={{
              padding: '10px 15px',
              backgroundColor: '#d4edda',
              borderRadius: '4px',
              border: '1px solid #c3e6cb',
              color: '#155724'
            }}
          >
            <strong>Готово к расчету!</strong> Все необходимые параметры
            выбраны.
          </div>
        )}
      </div>

      {result && calculationDetails && (
        <div
          style={{
            marginTop: '30px',
            padding: '20px',
            backgroundColor: 'white',
            borderRadius: '8px',
            border: '1px solid #dee2e6',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              borderBottom: '1px solid #dee2e6',
              paddingBottom: '15px'
            }}
          >
            <h2 style={{ margin: 0, color: '#333' }}>Результаты расчета</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setViewMode('structured')}
                style={{
                  padding: '8px 16px',
                  backgroundColor:
                    viewMode === 'structured' ? '#007bff' : '#e9ecef',
                  color: viewMode === 'structured' ? 'white' : '#495057',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: viewMode === 'structured' ? 'bold' : 'normal'
                }}
              >
                Структурированный вид
              </button>
              <button
                onClick={() => setViewMode('raw')}
                style={{
                  padding: '8px 16px',
                  backgroundColor: viewMode === 'raw' ? '#007bff' : '#e9ecef',
                  color: viewMode === 'raw' ? 'white' : '#495057',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: viewMode === 'raw' ? 'bold' : 'normal'
                }}
              >
                Исходный JSON
              </button>
            </div>
          </div>

          {viewMode === 'structured' ? (
            <StructuredResult data={calculationDetails} />
          ) : (
            <RawResult data={result} />
          )}
        </div>
      )}

      {/* Информационная панель */}
      <div
        style={{
          marginTop: '30px',
          padding: '15px',
          backgroundColor: '#f5f5f5',
          fontSize: '12px',
          borderRadius: '4px',
          border: '1px solid #e0e0e0'
        }}
      >
        <details>
          <summary style={{ fontWeight: 'bold', cursor: 'pointer' }}>
            Информация о выборе
          </summary>
          <div
            style={{
              marginTop: '10px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '10px'
            }}
          >
            <div>
              <strong>Режим:</strong>{' '}
              {mode === 'package' ? 'Пакет услуг' : 'Индивидуальные части'}
            </div>
            <div>
              <strong>Бренд:</strong>{' '}
              {selectedBrand
                ? brands.find((b) => b.id == selectedBrand)?.name
                : 'не выбран'}
            </div>
            <div>
              <strong>Модель:</strong>{' '}
              {selectedModel
                ? models.find((m) => m.id == selectedModel)?.name
                : 'не выбрана'}
            </div>
            <div>
              <strong>Пленка:</strong>{' '}
              {selectedFilm
                ? films.find((f) => f.id == selectedFilm)?.name
                : 'не выбрана'}
            </div>
            {mode === 'package' ? (
              <div>
                <strong>Пакет:</strong>{' '}
                {selectedPackage
                  ? packages.find((p) => p.id == selectedPackage)?.name
                  : 'не выбран'}
              </div>
            ) : (
              <div>
                <strong>Выбранных частей:</strong>{' '}
                {Object.keys(selectedParts).length}
              </div>
            )}
            <div>
              <strong>Можно рассчитать:</strong> {canCalculate() ? 'Да' : 'Нет'}
            </div>
          </div>
        </details>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        select:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        select:focus {
          outline: none;
          border-color: #2196f3;
          box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.2);
        }
        
        input[type="radio"] {
          margin-right: 5px;
        }
        
        /* Стили для скроллбара */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  )
}

export default CarCalculator
