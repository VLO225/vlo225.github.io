# Points each page's X/Twitter preview at a generated share card (see _cards/make_cards.py).
# Entries without a cover image use the card as their image (only for previews, never shown
# on the page). Entries with a cover image keep it on the page; only their preview tags are
# swapped to the card, after rendering.
Jekyll::Hooks.register :site, :post_read do |site|
  base = File.join(site.source, "cards")
  site.collections["entries"]&.docs&.each do |doc|
    name = doc.basename_without_ext
    if doc.data["image"]
      card = %w[jpg png].map { |x| "#{name}.#{x}" }.find { |f| File.exist?(File.join(base, f)) }
      doc.data["share_card"] = "/cards/#{card}" if card
      next
    end
    next unless File.exist?(File.join(base, "#{name}.png"))
    doc.data["image"] = "/cards/#{name}.png"
    doc.data["auto_card"] = true
  end
  if File.exist?(File.join(base, "site.png"))
    site.pages.each do |page|
      next if page.data["image"] || !page.html?
      page.data["image"] = "/cards/site.png"
      page.data["auto_card"] = true
    end
  end
end

Jekyll::Hooks.register :documents, :post_render do |doc|
  card = doc.data["share_card"]
  next unless card && doc.output
  site = doc.site
  url = "#{site.config['url']}#{site.config['baseurl']}#{card}"
  doc.output = doc.output
    .sub(/(<meta property="og:image" content=")[^"]*(")/) { "#{$1}#{url}#{$2}" }
    .sub(/(<meta name="twitter:image" content=")[^"]*(")/) { "#{$1}#{url}#{$2}" }
end
