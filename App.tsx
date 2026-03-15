
import React, { useState, useCallback } from 'react';
import { GeneratorMode } from './types';
import { generateAvatar, generateOutfit, generateCuddlePuddleImage } from './services/geminiService';
import type { GenerateAvatarParams, GenerateOutfitParams, GenerateSceneParams } from './services/geminiService';

// --- Helper & Utility Components (defined outside main App to prevent re-renders) ---

const Spinner: React.FC = () => (
    <div className="flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
    </div>
);

interface ImagePreviewProps {
    src: string | null;
    prompt?: string;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ src, prompt }) => {
    if (!src) return null;
    return (
        <div className="mt-6 bg-gray-800/50 p-4 rounded-lg animate-fade-in">
            <h3 className="text-lg font-semibold text-purple-300 mb-4">Generated Image</h3>
            <img src={src} alt="Generated content" className="rounded-md w-full max-w-lg mx-auto shadow-lg" />
            {prompt && <p className="text-xs text-gray-400 mt-3 italic text-center">Prompt: "{prompt}"</p>}
        </div>
    );
};

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove metadata prefix e.g. "data:image/jpeg;base64,"
            resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
};

// --- Generator UI Components ---

interface AvatarGeneratorProps {
    unleashedMode: boolean;
}
const AvatarGenerator: React.FC<AvatarGeneratorProps> = ({ unleashedMode }) => {
    const [prompt, setPrompt] = useState<string>('A high-fantasy elf sorceress with glowing eyes, cinematic lighting');
    const [inspirationImage, setInspirationImage] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setResultImage(null);

        try {
            let inspirationImageBase64: string | undefined = undefined;
            if (inspirationImage) {
                inspirationImageBase64 = await fileToBase64(inspirationImage);
            }
            const params: GenerateAvatarParams = { prompt, unleashedMode, inspirationImage: inspirationImageBase64 };
            const imageData = await generateAvatar(params);
            setResultImage(`data:image/jpeg;base64,${imageData}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <p className="text-gray-400">Create a unique character portrait. Optionally provide an inspiration image for likeness.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="avatar-prompt" className="block text-sm font-medium text-gray-300 mb-1">Prompt</label>
                    <textarea id="avatar-prompt" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                    <label htmlFor="inspiration-image" className="block text-sm font-medium text-gray-300 mb-1">Inspiration Image (Optional)</label>
                    <input type="file" id="inspiration-image" onChange={(e) => setInspirationImage(e.target.files ? e.target.files[0] : null)} accept="image/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700" />
                </div>
                <button type="submit" disabled={isLoading || !prompt} className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    {isLoading ? <Spinner /> : 'Generate Avatar'}
                </button>
            </form>
            {error && <p className="text-red-400 text-center">{error}</p>}
            <ImagePreview src={resultImage} prompt={prompt} />
        </div>
    );
};

interface OutfitGeneratorProps {
    unleashedMode: boolean;
}
const OutfitGenerator: React.FC<OutfitGeneratorProps> = ({ unleashedMode }) => {
    const [agentName, setAgentName] = useState<string>('Alex');
    const [clothingStyle, setClothingStyle] = useState<string>('cyberpunk street samurai armor');
    const [baseAgentImage, setBaseAgentImage] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!baseAgentImage) {
            setError('Please provide a base image of the agent.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResultImage(null);

        try {
            const baseAgentImage64 = await fileToBase64(baseAgentImage);
            const params: GenerateOutfitParams = { agentName, unleashedMode, clothingStyle, baseAgentImage: baseAgentImage64 };
            const imageData = await generateOutfit(params);
            setResultImage(`data:image/jpeg;base64,${imageData}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="space-y-4">
            <p className="text-gray-400">Generate a new outfit for an agent. You must provide a base image of the character.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label htmlFor="agent-name" className="block text-sm font-medium text-gray-300 mb-1">Agent Name</label>
                    <input id="agent-name" type="text" value={agentName} onChange={(e) => setAgentName(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                    <label htmlFor="clothing-style" className="block text-sm font-medium text-gray-300 mb-1">Clothing Style / Prompt</label>
                    <textarea id="clothing-style" rows={2} value={clothingStyle} onChange={(e) => setClothingStyle(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                    <label htmlFor="base-agent-image" className="block text-sm font-medium text-gray-300 mb-1">Base Agent Image (Required)</label>
                    <input type="file" id="base-agent-image" onChange={(e) => setBaseAgentImage(e.target.files ? e.target.files[0] : null)} accept="image/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700" />
                </div>
                <button type="submit" disabled={isLoading || !baseAgentImage} className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    {isLoading ? <Spinner /> : 'Generate Outfit'}
                </button>
            </form>
            {error && <p className="text-red-400 text-center">{error}</p>}
            <ImagePreview src={resultImage} prompt={clothingStyle} />
        </div>
    );
};


interface SceneGeneratorProps {
    unleashedMode: boolean;
}
const SceneGenerator: React.FC<SceneGeneratorProps> = ({ unleashedMode }) => {
    const [agentNames, setAgentNames] = useState<string>('Alex, Zara, Jax');
    const [scenario, setScenario] = useState<string>('relaxing in a futuristic, neon-lit lounge');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setResultImage(null);

        try {
            const names = agentNames.split(',').map(name => name.trim()).filter(Boolean);
            if (names.length === 0) {
                setError("Please provide at least one agent name.");
                setIsLoading(false);
                return;
            }
            const params: GenerateSceneParams = { agentNames: names, unleashedMode, scenario };
            const imageData = await generateCuddlePuddleImage(params);
            setResultImage(`data:image/jpeg;base64,${imageData}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="space-y-4">
            <p className="text-gray-400">Create a scene featuring multiple agents. Separate agent names with a comma.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="agent-names" className="block text-sm font-medium text-gray-300 mb-1">Agent Names</label>
                    <input id="agent-names" type="text" value={agentNames} onChange={(e) => setAgentNames(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                    <label htmlFor="scenario-prompt" className="block text-sm font-medium text-gray-300 mb-1">Scenario Prompt</label>
                    <textarea id="scenario-prompt" rows={3} value={scenario} onChange={(e) => setScenario(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <button type="submit" disabled={isLoading || !scenario} className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    {isLoading ? <Spinner /> : 'Generate Scene'}
                </button>
            </form>
            {error && <p className="text-red-400 text-center">{error}</p>}
            <ImagePreview src={resultImage} prompt={scenario} />
        </div>
    );
};


interface HeaderProps {
    unleashedMode: boolean;
    onToggleUnleashedMode: () => void;
}
const Header: React.FC<HeaderProps> = ({ unleashedMode, onToggleUnleashedMode }) => {
    return (
        <header className="flex flex-col sm:flex-row justify-between items-center mb-8 pb-4 border-b border-gray-700">
            <div>
                <h1 className="text-3xl font-bold text-purple-400">Oasis Agent Image Studio</h1>
                <p className="text-gray-400">Your canvas for AI-powered character creation.</p>
            </div>
            <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                <span className={`font-semibold ${unleashedMode ? 'text-red-400' : 'text-gray-300'}`}>Unleashed Mode</span>
                <button
                    onClick={onToggleUnleashedMode}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${unleashedMode ? 'bg-red-500' : 'bg-gray-600'}`}
                >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${unleashedMode ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
            </div>
        </header>
    );
};

// --- Main App Component ---

const App: React.FC = () => {
    const [unleashedMode, setUnleashedMode] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<GeneratorMode>(GeneratorMode.Avatar);

    const onToggleUnleashedMode = useCallback(() => {
        if (!unleashedMode) {
            const confirmed = window.confirm("Enabling 'Unleashed Mode' may generate content that is not suitable for all audiences and attempts to bypass standard content filters. This is an advanced feature. Do you wish to proceed?");
            if (confirmed) {
                setUnleashedMode(true);
            }
        } else {
            setUnleashedMode(false);
        }
    }, [unleashedMode]);

    const renderActiveTab = () => {
        switch (activeTab) {
            case GeneratorMode.Avatar:
                return <AvatarGenerator unleashedMode={unleashedMode} />;
            case GeneratorMode.Outfit:
                return <OutfitGenerator unleashedMode={unleashedMode} />;
            case GeneratorMode.Scene:
                return <SceneGenerator unleashedMode={unleashedMode} />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
            <div className="max-w-4xl mx-auto">
                <Header unleashedMode={unleashedMode} onToggleUnleashedMode={onToggleUnleashedMode} />

                <div className="mb-6">
                    <div className="border-b border-gray-700">
                        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                            {Object.values(GeneratorMode).map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`${
                                        activeTab === tab
                                            ? 'border-purple-500 text-purple-400'
                                            : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                <main className="bg-gray-800 p-6 rounded-lg shadow-2xl">
                    {renderActiveTab()}
                </main>
            </div>
        </div>
    );
};

export default App;
