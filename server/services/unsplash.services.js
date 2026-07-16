const Unsplash_URL = "https://api.unsplash.com/search/photos";

export const generatePhotoFromPrompt = async (query) => {
  try {
    const response = await fetch(
      `${Unsplash_URL}?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`,
      {
        headers: {
          Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
        },
      },
    );

    const data = await response.json();
    console.log("Unsplash raw response:", JSON.stringify(data).slice(0, 500)); // ADD THIS LINE

    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    const photo = data.results?.[0];

    if (!photo) {
      throw new Error("No photo found for this query");
    }

    return photo.urls.regular;
  } catch (error) {
    console.error("Unsplash Fetch Error:", error.message);
    throw new Error("Unsplash API fetch failed");
  }
};
