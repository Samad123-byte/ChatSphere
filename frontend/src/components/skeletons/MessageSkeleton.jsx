const MessageSkeleton = () => (
  <div className="cs-message-skeleton">
    {Array.from({ length: 6 }, (_, index) => {
      const sent = index % 2 === 1;

      return (
        <div
          key={index}
          className={`flex items-end gap-2 mb-4 ${sent ? "justify-end" : ""}`}
        >
          {!sent && <div className="cs-skeleton h-8 w-8 rounded-xl" />}
          <div className={sent ? "text-right" : ""}>
            <div
              className={`cs-skeleton h-3 w-12 rounded-md mb-2 ${
                sent ? "ml-auto" : ""
              }`}
            />
            <div
              className={`cs-skeleton h-14 rounded-2xl ${
                index % 3 === 0 ? "w-56" : "w-40"
              }`}
            />
          </div>
        </div>
      );
    })}
  </div>
);

export default MessageSkeleton;
