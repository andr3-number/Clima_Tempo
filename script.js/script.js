import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    
    // ✅ Chave API atualizada
    const API_KEY = "33ff30797aa5673bde141ad56f490ae8"; 

    if (!city) {
        return NextResponse.json({ error: "Cidade não informada" }, { status: 400 });
    }

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=pt_br&appid=${API_KEY}`
        );

        const data = await response.json();

        if (data.cod !== 200) {
            return NextResponse.json({ error: "Cidade não encontrada" }, { status: 404 });
        }

        return NextResponse.json({
            cidade: data.name,
            temp: data.main.temp,
            descricao: data.weather[0].description,
            umidade: data.main.humidity,
            icone: data.weather[0].icon
        });

    } catch (error) {
        return NextResponse.json({ error: "Erro ao conectar com o serviço" }, { status: 500 });
    }
}


 'use client';
import { useState } from 'react';

export default function Previsao() {
    const [cidade, setCidade] = useState('');
    const [dados, setDados] = useState(null);
    const [carregando, setCarregando] = useState(false);

    async function buscarClima() {
        if (!cidade) return alert("Digite o nome de uma cidade!");
        
        setCarregando(true);
        try {
            const res = await fetch(`/api/weather?city=${cidade}`);
            const info = await res.json();
            
            if (info.error) {
                alert(info.error);
                setDados(null);
            } else {
                setDados(info);
            }
        } catch (error) {
            alert("Erro ao buscar dados.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'sans-serif', minHeight: '100vh', backgroundColor: '#f0f0f0' }}>
            <h1 style={{ color: '#333' }}>Previsão do Tempo 🌤️</h1>
            
            <div style={{ marginBottom: '20px' }}>
                <input 
                    type="text" 
                    placeholder="Ex: Londrina, Curitiba..." 
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && buscarClima()} // Busca ao apertar Enter
                    style={{ padding: '12px', border: '3px solid #000', width: '250px', fontWeight: 'bold' }}
                />
                <button 
                    onClick={buscarClima} 
                    disabled={carregando}
                    style={{ padding: '12px 20px', background: '#000', color: '#fff', marginLeft: '10px', cursor: 'pointer', fontWeight: 'bold', border: 'none' }}
                >
                    {carregando ? 'Buscando...' : 'Consultar'}
                </button>
            </div>

            {dados && (
                <div style={{ 
                    marginTop: '20px', 
                    border: '4px solid #000', 
                    padding: '30px', 
                    display: 'inline-block', 
                    backgroundColor: '#fff',
                    boxShadow: '10px 10px 0px #000' 
                }}>
                    <h2 style={{ margin: '0' }}>{dados.cidade}</h2>
                    <p style={{ fontSize: '3em', fontWeight: 'bold', margin: '10px 0' }}>
                        {Math.round(dados.temp)}°C
                    </p>
                    <p style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>
                        {dados.descricao}
                    </p>
                    <div style={{ borderTop: '2px solid #eee', paddingTop: '10px' }}>
                        <p>💧 Umidade: {dados.umidade}%</p>
                    </div>
                    <img 
                        src={`http://openweathermap.org/img/wn/${dados.icone}@2x.png`} 
                        alt="ícone do tempo" 
                        style={{ width: '100px' }}
                    />
                </div>
            )}
        </div>
    );
}