using MediatR;
using deneme.Common.Api;
using deneme.Data;
using deneme.Models;
using System.Threading;
using System.Threading.Tasks;

namespace deneme.Features.Tasks.Queries.GetTaskById
{
    public record GetTaskByIdQuery(int Id) : IRequest<ApiResponse<TodoTask>>;

    public class GetTaskByIdQueryHandler : IRequestHandler<GetTaskByIdQuery, ApiResponse<TodoTask>>
    {
        private readonly AppDbContext _context;

        public GetTaskByIdQueryHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<TodoTask>> Handle(GetTaskByIdQuery request, CancellationToken cancellationToken)
        {
            var task = await _context.Tasks.FindAsync(new object[] { request.Id }, cancellationToken);

            if (task == null)
            {
                return ApiResponse<TodoTask>.Failure($"Task with ID {request.Id} not found.");
            }

            return ApiResponse<TodoTask>.Success(task);
        }
    }
}
