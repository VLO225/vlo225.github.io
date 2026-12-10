# Builds one page per topic hub listed in _data/topics.yml, at /topics/<slug>/.
module TopicPages
  class TopicPage < Jekyll::PageWithoutAFile
    def initialize(site, topic)
      super(site, site.source, File.join("topics", topic["slug"]), "index.html")
      data.merge!("layout" => "topic", "title" => topic["title"], "description" => topic["blurb"], "topic" => topic)
    end
  end

  class Generator < Jekyll::Generator
    safe true
    priority :low
    def generate(site)
      (site.data["topics"] || []).each { |t| site.pages << TopicPage.new(site, t) }
    end
  end
end
