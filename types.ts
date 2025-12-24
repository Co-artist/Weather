
export interface WeatherData {
  city: string;
  temp: number;
  condition: WeatherCondition;
  high: number;
  low: number;
  humidity: number;
  windSpeed: number;
  visibility: number;
  pressure: number;
  forecast: ForecastDay[];
  hourly: HourlyData[];
}

export interface ForecastDay {
  day: string;
  temp: number;
  condition: WeatherCondition;
}

export interface HourlyData {
  time: string;
  temp: number;
}

export enum WeatherCondition {
  Sunny = 'Sunny',
  Cloudy = 'Cloudy',
  Rainy = 'Rainy',
  Stormy = 'Stormy',
  Snowy = 'Snowy',
  Mist = 'Mist'
}

export interface AIInsight {
  summary: string;
  lifestyleTip: string;
  dressCode: string;
  adventureScore: number;
}
