// Download the itinerary as a markdown file
export function downloadItinerary(title: string, itinerary: string): void {
  console.log("download Itinerary")
  console.log(title, itinerary)
  if (!title || !itinerary) return;
  
  // Create the content with proper markdown formatting
  const content = `# ${title}\n\n${itinerary}`;

  // Create a Blob with the content
  const blob = new Blob([content], { type: 'text/markdown' });
  
  // Create a URL for the Blob
  const url = URL.createObjectURL(blob);
  
  // Create a temporary anchor element
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/\s+/g, '-').toLowerCase()}.md`;
  
  // Append to the document, click, and remove
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  // Clean up the URL object
  URL.revokeObjectURL(url);
}

// Share the itinerary using the Web Share API
export function shareItinerary(title: string): void {
  if (!title) return;
  
  if (navigator.share) {
    navigator.share({
      title: title,
      text: `Check out my travel itinerary: ${title}`,
    }).catch(err => {
      console.error('Error sharing:', err);
    });
  } else {
    // Fallback for browsers that don't support the Web Share API
    alert('Sharing is not supported in your browser. You can download the itinerary instead.');
  }
}
