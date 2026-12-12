# Ranks "Related in the archive" for each entry. Tags are weighted by rarity (a tag on
# half the archive says little), "what-if" counts for nothing, sharing a topic hub adds
# a little, and entries from the same series are left out because the series rail
# already lists them. Result: page.related = up to 3 entry documents.
Jekyll::Hooks.register :site, :post_read do |site|
  docs = site.collections["entries"]&.docs || []
  next if docs.empty?
  ignore = %w[what-if]
  df = Hash.new(0)
  docs.each { |d| (d.data["tags"] || []).map(&:downcase).uniq.each { |t| df[t] += 1 } }
  n = docs.size.to_f
  weight = ->(t) { ignore.include?(t) ? 0.0 : Math.log(n / df[t]) }
  hubs = (site.data["topics"] || []).map { |h| (h["tags"] || []).map(&:downcase) }
  hubs_of = ->(tags) { hubs.each_index.select { |i| (hubs[i] & tags).any? } }
  info = docs.to_h { |d| t = (d.data["tags"] || []).map(&:downcase).uniq; [d, [t, hubs_of.(t)]] }
  docs.each do |d|
    tags, myhubs = info[d]
    yr = d.data["year"].to_i
    scored = docs.filter_map do |o|
      next if o.equal?(d)
      next if d.data["series"] && o.data["series"] == d.data["series"]
      otags, ohubs = info[o]
      s = (tags & otags).sum { |t| weight.(t) } + 0.75 * (myhubs & ohubs).size
      next if s < 2.0
      gap = (yr.zero? || o.data["year"].to_i.zero?) ? 50 : (yr - o.data["year"].to_i).abs
      [-s, gap, -o.date.to_i, o]
    end
    d.data["related"] = scored.sort_by { |a| a[0..2] }.first(3).map(&:last)
  end
end
