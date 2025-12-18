import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChefHat, Upload, Utensils, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { CookingMethod, DeliveryType, SoupTheme } from '../types';
import { supabase } from '../lib/supabase';

import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { z } from "zod";
import { PromptTemplate } from "@langchain/core/prompts";

// Client-side AI processing using LangChain
const processTextWithAI = async (text: string) => {
  console.log('Processing text with AI:', text);
  
  const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
  const baseUrl = import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';

  if (!apiKey) {
    console.warn('DeepSeek API Key not found in env, falling back to mock.');
    // Mock Fallback
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      emotion_summary: text.length > 20 ? text.substring(0, 15) + "..." : text,
      display_content: text
    };
  }

  try {
    const model = new ChatOpenAI({
      // Explicitly pass the apiKey. LangChain defaults to looking for OPENAI_API_KEY env var if not passed.
      apiKey: apiKey, 
      configuration: {
        baseURL: baseUrl,
      },
      modelName: "deepseek-chat",
      temperature: 0.7,
    });

    const parser = StructuredOutputParser.fromZodSchema(
      z.object({
        emotion_summary: z.string().describe("A short, poetic, 1-line summary of the emotion (max 20 chars)"),
        display_content: z.string().describe("The polished, structured version of the user's content"),
      })
    );

    const prompt = PromptTemplate.fromTemplate(
      `你是一个温暖的冬至饺子铺的主理人。你的任务是接收用户输入的文字（可能是一段心情、祝福或故事），并将其转化为一张精美的“情绪卡片”内容。
      
      请遵循以下原则：
      1. **情绪摘要 (emotion_summary)**：提炼出一句简短、温暖、富有诗意或哲理的标题（15字以内），作为这碗饺子的“味道”。
      2. **展示内容 (display_content)**：对用户的原文进行微调和排版，使其更适合阅读。保留原意，不要虚构事实。如果用户输入很乱，可以适当润色标点和分段；如果用户输入已经很好，则保持原样。
      3. 语气要温暖、治愈、克制。

      {format_instructions}

      用户输入: {input}`
    );

    const chain = prompt.pipe(model).pipe(parser);

    console.log("Calling LangChain...");
    const result = await chain.invoke({
      input: text,
      format_instructions: parser.getFormatInstructions(),
    });

    console.log('AI Response:', result);
    return {
      emotion_summary: result.emotion_summary || text.substring(0, 15),
      display_content: result.display_content || text
    };

  } catch (err) {
    console.error('Failed to process text with AI, falling back to local:', err);
    // Fallback logic
    return {
      emotion_summary: text.length > 20 ? text.substring(0, 15) + "..." : text,
      display_content: text
    };
  }
};

const INGREDIENTS = [
  { id: 'pork', name: '猪肉', icon: '🥩' },
  { id: 'beef', name: '牛肉', icon: '🐂' },
  { id: 'mutton', name: '羊肉', icon: '🐏' },
  { id: 'cabbage', name: '白菜', icon: '🥬' },
  { id: 'leek', name: '韭菜', icon: '🌿' },
  { id: 'mushroom', name: '香菇', icon: '🍄' },
  { id: 'shrimp', name: '虾仁', icon: '🍤' },
  { id: 'corn', name: '玉米', icon: '🌽' },
  { id: 'egg', name: '鸡蛋', icon: '🥚' },
];

const COOKING_METHODS: { id: CookingMethod; name: string; icon: string }[] = [
  { id: 'boiled', name: '水饺', icon: '💧' },
  { id: 'steamed', name: '蒸饺', icon: '🌫️' },
  { id: 'fried', name: '煎饺', icon: '🔥' },
];

const CreateDumpling: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [customIngredient, setCustomIngredient] = useState('');
  const [cookingMethod, setCookingMethod] = useState<CookingMethod>('boiled');
  const [content, setContent] = useState('');
  const [theme, setTheme] = useState<SoupTheme>('clear');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('public');
  const [secretCode, setSecretCode] = useState('');
  const [secretCodeHint, setSecretCodeHint] = useState('');

  const toggleIngredient = (id: string) => {
    if (selectedIngredients.includes(id)) {
      setSelectedIngredients(prev => prev.filter(i => i !== id));
    } else {
      if (selectedIngredients.length < 3) {
        setSelectedIngredients(prev => [...prev, id]);
      }
    }
  };

  const addCustomIngredient = () => {
    if (customIngredient.trim() && selectedIngredients.length < 3) {
      // Use a special prefix or just the string for custom ingredients
      // For simplicity, we just use the string. 
      // Note: We might want to ensure uniqueness or handle collisions, but for MVP it's fine.
      if (!selectedIngredients.includes(customIngredient.trim())) {
         setSelectedIngredients(prev => [...prev, customIngredient.trim()]);
         setCustomIngredient('');
      }
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsSubmitting(true);

    try {
      // 1. Process text with AI (Mocked for now)
      const aiResult = await processTextWithAI(content);

      // 2. Hash secret code if private
      let secretCodeHash = null;
      if (deliveryType === 'private' && secretCode) {
        // Handle Unicode characters (e.g., Chinese) for btoa
        // btoa only accepts Latin1 characters, so we need to encode properly
        const encoder = new TextEncoder();
        const data = encoder.encode(secretCode);
        // Convert Uint8Array to binary string
        const binary = Array.from(data, (byte) => String.fromCharCode(byte)).join('');
        secretCodeHash = btoa(binary);
        console.log('Created Hash:', secretCodeHash, 'for code:', secretCode);
      }

      // 3. Save to Supabase
      const { error } = await supabase
        .from('dumplings')
        .insert({
          ingredients: selectedIngredients,
          cooking_method: cookingMethod,
          content: content,
          emotion_summary: aiResult.emotion_summary,
          display_content: aiResult.display_content,
          delivery_type: deliveryType,
          theme: theme,
          secret_code_hash: secretCodeHash,
          secret_code_hint: deliveryType === 'private' ? secretCodeHint : null,
          is_system: false
        });

      if (error) throw error;

      // 4. Navigate to success/home
      navigate('/');
    } catch (error) {
      console.error('Error creating dumpling:', error);
      alert('包饺子失败了，请稍后再试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto pb-20">
        {/* Header */}
        <div className="flex items-center mb-6">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-orange-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-primary" />
          </button>
          <h1 className="text-2xl font-bold text-primary ml-2">包一个饺子</h1>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-between mb-8 px-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                step >= s ? "bg-primary text-white" : "bg-gray-200 text-gray-500"
              )}>
                {s}
              </div>
              {s < 3 && <div className={cn("w-12 h-1 mx-2", step > s ? "bg-primary" : "bg-gray-200")} />}
            </div>
          ))}
        </div>

        {/* Step 1: Ingredients & Method */}
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center text-gray-700">
                <Utensils className="w-5 h-5 mr-2 text-primary" /> 选择馅料 (最多3种)
              </h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {INGREDIENTS.map((ing) => (
                  <button
                    key={ing.id}
                    onClick={() => toggleIngredient(ing.id)}
                    className={cn(
                      "p-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all",
                      selectedIngredients.includes(ing.id) 
                        ? "border-primary bg-orange-50 text-primary" 
                        : "border-gray-200 hover:border-orange-200 bg-white"
                    )}
                  >
                    <span className="text-2xl mb-1">{ing.icon}</span>
                    <span className="text-sm font-medium">{ing.name}</span>
                  </button>
                ))}
              </div>

              {/* Custom Ingredient Input */}
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={customIngredient}
                  onChange={(e) => setCustomIngredient(e.target.value)}
                  placeholder="自定义馅料..."
                  className="flex-1 p-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-0"
                  onKeyDown={(e) => e.key === 'Enter' && addCustomIngredient()}
                  disabled={selectedIngredients.length >= 3}
                />
                <button
                  onClick={addCustomIngredient}
                  disabled={!customIngredient.trim() || selectedIngredients.length >= 3}
                  className="px-4 bg-primary text-white rounded-xl font-bold disabled:opacity-50"
                >
                  添加
                </button>
              </div>

              {/* Selected Ingredients Display */}
              {selectedIngredients.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedIngredients.map(id => {
                    const ing = INGREDIENTS.find(i => i.id === id);
                    return (
                      <span key={id} className="px-3 py-1 bg-orange-100 text-primary rounded-full text-sm font-medium flex items-center">
                        {ing ? `${ing.icon} ${ing.name}` : `✨ ${id}`}
                        <button 
                          onClick={() => toggleIngredient(id)}
                          className="ml-2 hover:text-red-500"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center text-gray-700">
                <ChefHat className="w-5 h-5 mr-2 text-primary" /> 选择做法
              </h2>
              <div className="flex gap-4">
                {COOKING_METHODS.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setCookingMethod(method.id)}
                    className={cn(
                      "flex-1 p-4 rounded-xl border-2 flex flex-col items-center transition-all",
                      cookingMethod === method.id
                        ? "border-primary bg-orange-50 text-primary"
                        : "border-gray-200 hover:border-orange-200 bg-white"
                    )}
                  >
                    <span className="text-2xl mb-2">{method.icon}</span>
                    <span className="font-medium">{method.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <button
              onClick={() => setStep(2)}
              disabled={selectedIngredients.length === 0}
              className="w-full py-3 bg-primary text-white rounded-full font-bold text-lg shadow-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              下一步
            </button>
          </motion.div>
        )}

        {/* Step 2: Content & Emotion */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <section>
              <h2 className="text-lg font-semibold mb-4 text-gray-700">这碗饺子代表了什么情绪？</h2>
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => setTheme('clear')}
                  className={cn(
                    "flex-1 p-4 rounded-xl border-2 text-center transition-all",
                    theme === 'clear'
                      ? "border-blue-400 bg-blue-50 text-blue-600"
                      : "border-gray-200 text-gray-500"
                  )}
                >
                  <span className="block text-xl mb-1">🥣 清汤</span>
                  <span className="text-sm">温暖 / 祝福 / 感激</span>
                </button>
                <button
                  onClick={() => setTheme('sour')}
                  className={cn(
                    "flex-1 p-4 rounded-xl border-2 text-center transition-all",
                    theme === 'sour'
                      ? "border-red-400 bg-red-50 text-red-600"
                      : "border-gray-200 text-gray-500"
                  )}
                >
                  <span className="block text-xl mb-1">🥘 酸汤</span>
                  <span className="text-sm">遗憾 / 思念 / 未说出口</span>
                </button>
              </div>

              <div className="relative">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="写下你的心情、祝福，或者那个未曾寄出的故事..."
                  className="w-full h-40 p-4 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-0 resize-none bg-white/80"
                  maxLength={120}
                />
                <div className="absolute bottom-3 right-3 text-sm text-gray-400">
                  {content.length}/120 (至少10字)
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2 flex items-center">
                * AI 将会为你生成一张情绪卡片
              </p>
            </section>

            {/* Optional Image Upload Placeholder */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-primary hover:text-primary transition-colors cursor-pointer bg-white/50">
              <Upload className="w-8 h-8 mb-2" />
              <span className="text-sm">添加一张图片 (可选)</span>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border-2 border-gray-300 text-gray-600 rounded-full font-bold hover:bg-gray-50"
              >
                上一步
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={content.length < 10}
                className="flex-1 py-3 bg-primary text-white rounded-full font-bold shadow-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                下一步
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Delivery */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <section>
              <h2 className="text-lg font-semibold mb-4 text-gray-700">想要怎么送出这碗饺子？</h2>
              
              <div className="space-y-4">
                <button
                  onClick={() => setDeliveryType('public')}
                  className={cn(
                    "w-full p-4 rounded-xl border-2 text-left transition-all flex items-start",
                    deliveryType === 'public'
                      ? "border-primary bg-orange-50"
                      : "border-gray-200 bg-white"
                  )}
                >
                  <div className="mr-4 text-2xl">🌏</div>
                  <div>
                    <h3 className={cn("font-bold", deliveryType === 'public' ? "text-primary" : "text-gray-700")}>公开分享</h3>
                    <p className="text-sm text-gray-500">放入公共饺子池，有缘人可能会吃到它</p>
                  </div>
                </button>

                <button
                  onClick={() => setDeliveryType('private')}
                  className={cn(
                    "w-full p-4 rounded-xl border-2 text-left transition-all flex items-start",
                    deliveryType === 'private'
                      ? "border-primary bg-orange-50"
                      : "border-gray-200 bg-white"
                  )}
                >
                  <div className="mr-4 text-2xl">🔒</div>
                  <div>
                    <h3 className={cn("font-bold", deliveryType === 'private' ? "text-primary" : "text-gray-700")}>暗号送达</h3>
                    <p className="text-sm text-gray-500">设置一个暗号，只有知道暗号的人才能吃到</p>
                  </div>
                </button>
              </div>
            </section>

            {deliveryType === 'private' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-white p-4 rounded-xl border border-orange-100 shadow-sm"
              >
                <label className="block text-sm font-medium text-gray-700 mb-1">设置暗号</label>
                <input
                  type="text"
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                  placeholder="例如：冬至快乐2024"
                  className="w-full p-3 rounded-lg border-2 border-gray-200 focus:border-primary focus:ring-0"
                />
                
                <label className="block text-sm font-medium text-gray-700 mt-4 mb-1">暗号提示 (可选)</label>
                <input
                  type="text"
                  value={secretCodeHint}
                  onChange={(e) => setSecretCodeHint(e.target.value)}
                  placeholder="例如：还记得我们在哪第一次见面的吗？"
                  className="w-full p-3 rounded-lg border-2 border-gray-200 focus:border-primary focus:ring-0"
                />
                
                <p className="text-xs text-gray-500 mt-2">
                  * 对方需要输入完全一致的暗号才能接收
                </p>
              </motion.div>
            )}

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 border-2 border-gray-300 text-gray-600 rounded-full font-bold hover:bg-gray-50"
              >
                上一步
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || (deliveryType === 'private' && !secretCode)}
                className="flex-1 py-3 bg-primary text-white rounded-full font-bold shadow-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  "正在包..."
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" /> 下锅！
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default CreateDumpling;
