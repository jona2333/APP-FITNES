
import React, { useState, useCallback } from 'react';
import { educationalTopics } from '../constants';
import { getEducationalContent } from '../services/geminiService';
import Card from './common/Card';
import Spinner from './common/Spinner';

const Learn: React.FC = () => {
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
    const [content, setContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchContent = useCallback(async (topic: string) => {
        if (selectedTopic === topic && content) return;

        setSelectedTopic(topic);
        setIsLoading(true);
        setError(null);
        setContent('');
        try {
            const result = await getEducationalContent(topic);
            setContent(result);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [content, selectedTopic]);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Centro de Aprendizaje</h1>
            <p className="text-gray-400">Selecciona un tema para obtener información de nuestro entrenador IA.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1">
                    <Card>
                        <h2 className="text-xl font-bold mb-4">Temas</h2>
                        <ul className="space-y-2">
                            {educationalTopics.map(topic => (
                                <li key={topic}>
                                    <button 
                                        onClick={() => fetchContent(topic)}
                                        className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${selectedTopic === topic ? 'bg-cyan-500 text-gray-900 font-bold' : 'hover:bg-gray-700'}`}
                                    >
                                        {topic}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>
                <div className="md:col-span-2">
                    <Card className="min-h-[400px]">
                        {isLoading && <Spinner text="Cargando conocimiento..." />}
                        {error && <p className="text-red-400 text-center">{error}</p>}
                        {!isLoading && !error && (
                            content ? (
                                <div className="prose prose-invert prose-p:text-gray-300 prose-strong:text-white space-y-4">
                                     <h2 className="text-2xl font-bold text-cyan-400 mb-4">{selectedTopic}</h2>
                                    {content.split('\n').map((paragraph, index) => (
                                        <p key={index}>{paragraph}</p>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
                                    <p className="text-lg">Selecciona un tema para comenzar a aprender.</p>
                                    <p className="text-sm mt-2">El conocimiento es poder, ¡especialmente en el fitness!</p>
                                </div>
                            )
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Learn;
