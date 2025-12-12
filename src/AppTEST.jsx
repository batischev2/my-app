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
  const [loading, setLoading] = useState({
    brands: false,
    models: false,
    packages: false,
    films: false,
    parts: false,
    calculate: false
  })
  const [error, setError] = useState(null)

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

        try {
          const response = await fetchData(`${API_BASE}/calculate`, 'POST', {
            model_id: parseInt(selectedModel),
            package_id: parseInt(selectedPackage),
            film_id: parseInt(selectedFilm)
          })

          setResult(response)
        } catch (err) {
          setError(`Ошибка расчета: ${err.message}`)
          setResult(null)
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
        } catch (err) {
          setError(`Ошибка расчета: ${err.message}`)
          setResult(null)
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

  return (
    <div
      style={{
        padding: '20px',
        maxWidth: '1000px',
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
          borderRadius: '8px'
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
              <div>Загрузка частей...</div>
            ) : parts.length > 0 ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '15px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  padding: '10px',
                  border: '1px solid #eee',
                  borderRadius: '4px'
                }}
              >
                {parts.map((part) => (
                  <div
                    key={part.id}
                    style={{
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: selectedParts[part.id]
                        ? '#e8f5e9'
                        : 'white'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                      {part.name}
                    </div>
                    {part.description && (
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#666',
                          marginBottom: '5px'
                        }}
                      >
                        {part.description}
                      </div>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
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
                          padding: '5px 10px',
                          backgroundColor: '#6c757d',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        -
                      </button>
                      <span style={{ minWidth: '40px', textAlign: 'center' }}>
                        {selectedParts[part.id] || 0}
                      </span>
                      <button
                        onClick={() =>
                          handlePartQuantityChange(
                            part.id,
                            (selectedParts[part.id] || 0) + 1
                          )
                        }
                        style={{
                          padding: '5px 10px',
                          backgroundColor: '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: '#666', fontStyle: 'italic' }}>
                Нет доступных частей
              </div>
            )}
            {Object.keys(selectedParts).length > 0 && (
              <div
                style={{
                  marginTop: '15px',
                  padding: '10px',
                  backgroundColor: '#f0f8ff',
                  borderRadius: '4px'
                }}
              >
                <strong>Выбрано частей:</strong>{' '}
                {Object.keys(selectedParts).length}
                <ul style={{ margin: '5px 0 0 0', paddingLeft: '20px' }}>
                  {Object.entries(selectedParts).map(([partId, quantity]) => {
                    const part = parts.find((p) => p.id == partId)
                    return part ? (
                      <li key={partId}>
                        {part.name}: {quantity} шт.
                      </li>
                    ) : null
                  })}
                </ul>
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
          alignItems: 'center'
        }}
      >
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
            fontSize: '16px'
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
            marginBottom: '20px',
            padding: '10px',
            backgroundColor: '#e8f5e9',
            borderRadius: '4px',
            border: '1px solid #c8e6c9'
          }}
        >
          <strong>Выбрано:</strong>
          <div>Модель: {models.find((m) => m.id == selectedModel)?.name}</div>
          <div>Пленка: {films.find((f) => f.id == selectedFilm)?.name}</div>
          {mode === 'package' ? (
            <div>
              Пакет: {packages.find((p) => p.id == selectedPackage)?.name}
            </div>
          ) : (
            <div>Частей выбрано: {Object.keys(selectedParts).length}</div>
          )}
        </div>
      )}

      {result && (
        <div
          style={{
            marginTop: '20px',
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            border: '1px solid #dee2e6'
          }}
        >
          <h2 style={{ color: '#333', marginBottom: '15px' }}>
            Результат расчета
          </h2>

          <div
            style={{
              backgroundColor: 'white',
              padding: '15px',
              borderRadius: '4px',
              overflowX: 'auto'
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
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>

          {/* Пример вывода конкретных полей, если известна структура ответа */}
          {result.price && (
            <div
              style={{
                marginTop: '15px',
                padding: '15px',
                backgroundColor: '#e8f5e9',
                borderRadius: '4px',
                border: '1px solid #c8e6c9'
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', color: '#2e7d32' }}>
                Итоговая стоимость: {result.price} руб.
              </h3>
              {result.duration && (
                <p style={{ margin: '5px 0', color: '#388e3c' }}>
                  Срок выполнения: {result.duration} дней
                </p>
              )}
            </div>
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
          borderRadius: '4px'
        }}
      >
        <details>
          <summary>Информация о выборе</summary>
          <div>
            <strong>Режим:</strong>{' '}
            {mode === 'package' ? 'Пакет услуг' : 'Индивидуальные части'}
          </div>
          <div>
            <strong>Бренд:</strong> {selectedBrand || 'не выбран'}
          </div>
          <div>
            <strong>Модель:</strong> {selectedModel || 'не выбрана'}
          </div>
          <div>
            <strong>Пленка:</strong> {selectedFilm || 'не выбрана'}
          </div>
          {mode === 'package' ? (
            <div>
              <strong>Пакет:</strong> {selectedPackage || 'не выбран'}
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
      `}</style>
    </div>
  )
}

export default CarCalculator
