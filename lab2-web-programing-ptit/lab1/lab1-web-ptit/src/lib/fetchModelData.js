/**
 * fetchModel - Fetch a model from the web server.
 * Fetches data from the local Node.js backend.
 *
 * @param {string} url      The URL to issue the GET request.
 *
 */
async function fetchModel(url) {
  try {
    // Gọi tới Backend Server đang khởi chạy ở cổng 8080
    const baseURL = 'http://localhost:8081';
    const response = await fetch(baseURL + url, {
      credentials: "include"
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
}

export default fetchModel;
